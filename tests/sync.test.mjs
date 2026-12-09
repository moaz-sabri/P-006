// Optional account sync, against an in-memory stand-in for POST /api/sync (same rules as SyncService).
import test from "node:test";
import assert from "node:assert/strict";
import { openMemory } from "../src/js/repositories/memory.js";
import { tracked, createSync, CLAIM_AT } from "../src/js/foundation/sync.js";
import { STORES, clean } from "../src/js/domain/schema.js";
import { cleanSettings } from "../src/js/services/backup.js";
import { createFinanceService } from "../src/js/services/finance.js";

const SYNCED = [...STORES, "settings"];
const cleanAny = (s, d) => s === "settings" ? cleanSettings(d) : clean(s, d);

function server({ limit = Infinity } = {}) {
    const rows = new Map();
    let seq = 0;
    const live = () => [...rows.values()].filter(r => r.data).length;
    const api = async (path, { since, changes }) => {
        const conflicts = [];
        const rejected = [];
        for (const c of changes) {
            const k = `${c.store}/${c.id}`;
            const old = rows.get(k);
            if (old && old.at > c.at) { conflicts.push(old); continue; }
            if (!c.data && !old?.data) continue;
            if (c.data && !old?.data && live() >= limit) { rejected.push(k); continue; }
            rows.set(k, { store: c.store, id: c.id, data: c.data, at: c.at, seq: ++seq });
        }
        const page = [...rows.values()].filter(r => r.seq > since).sort((a, b) => a.seq - b.seq);
        return { changes: page, conflicts, rejected, cursor: page.at(-1)?.seq ?? since, more: false };
    };
    return { rows, api };
}

function device(api, time = { now: 1000 }) {
    const store = openMemory();
    const db = tracked(store, { stores: SYNCED, now: () => time.now });
    return { store, db, sync: createSync({ store, api, stores: SYNCED, clean: cleanAny }), time };
}

const member = (id, name) => ({ id, name });

test("changes are noted in the outbox in the same commit, also without an account", async () => {
    const { store, db, sync } = device(server().api);
    await db.commit([{ store: "members", put: member("m1", "Sara") }]);
    assert.deepEqual((await store.all("outbox")).map(o => o.id), ["members/m1"]);
    assert.equal(await sync.sync(), null, "no account: nothing is sent");
});

test("first sign-in merges local data into the account; the other device gets it", async () => {
    const srv = server();
    const a = device(srv.api);
    const b = device(srv.api);
    await a.db.commit([{ store: "members", put: member("m1", "from A") }]);
    await a.sync.adopt("7");
    await a.sync.sync();
    await b.store.commit([{ store: "members", put: member("m2", "B before the feature") }]);
    assert.equal(await b.sync.adopt("7"), "merged");
    await b.sync.sync();
    await a.sync.sync();
    assert.deepEqual((await a.store.all("members")).map(m => m.id).sort(), ["m1", "m2"]);
    assert.deepEqual((await b.store.all("members")).map(m => m.id).sort(), ["m1", "m2"]);
});

test("default categories seeded on a new device never overwrite the account's renamed ones", async () => {
    const srv = server();
    const a = device(srv.api, { now: 5000 });
    await createFinanceService(a.db).seed(id => `default ${id}`);
    const [first] = await a.store.all("categories");
    await a.db.commit([{ store: "categories", put: { ...first, name: "renamed" } }]);
    await a.sync.adopt("7");
    await a.sync.sync();

    const b = device(srv.api, { now: 9000 });
    await createFinanceService(b.db).seed(id => `default ${id}`);
    assert.ok((await b.store.all("outbox")).every(o => o.at === CLAIM_AT), "seeds are fill-only");
    await b.sync.adopt("7");
    await b.sync.sync();
    assert.equal((await b.store.all("categories")).find(c => c.id === first.id).name, "renamed");
});

test("currency and opening balance sync; invalid settings from the server are cleaned", async () => {
    const srv = server();
    const a = device(srv.api);
    const b = device(srv.api);
    await a.sync.adopt("7");
    await b.sync.adopt("7");
    await a.db.commit([{ store: "settings", put: cleanSettings({ currency: "USD", openingBalance: 5000 }) }]);
    await a.sync.sync();
    await b.sync.sync();
    const [s] = await b.store.all("settings");
    assert.equal(s.currency, "USD");
    assert.equal(s.openingBalance, 5000);
    assert.equal(cleanSettings({ currency: "dollars" }).currency, "EUR");
});

test("deletes reach other devices; the latest edit wins", async () => {
    const srv = server();
    const a = device(srv.api);
    const b = device(srv.api);
    await a.sync.adopt("7");
    await b.sync.adopt("7");
    await a.db.commit([{ store: "members", put: member("m1", "x") }]);
    await a.sync.sync();
    await b.sync.sync();
    a.time.now = 2000;
    await a.db.commit([{ store: "members", remove: "m1" }]);
    await a.sync.sync();
    await b.sync.sync();
    assert.equal((await b.store.all("members")).length, 0);
});

test("a local edit made during a sync is not overwritten by the reply", async () => {
    const srv = server();
    const a = device(srv.api);
    let edit;
    const slow = async (path, body) => { await edit?.(); return srv.api(path, body); };
    const b = device(slow, { now: 3000 });
    await a.sync.adopt("7");
    await a.db.commit([{ store: "members", put: member("m1", "v1") }]);
    await a.sync.sync();
    await b.sync.adopt("7");
    edit = async () => { edit = null; await b.db.commit([{ store: "members", put: member("m1", "edited meanwhile") }]); };
    await b.sync.sync();
    assert.equal((await b.store.all("members"))[0].name, "edited meanwhile");
    assert.equal(await b.sync.pending(), 1);
});

test("records over the plan limit stay on the device and are reported", async () => {
    const srv = server({ limit: 1 });
    const a = device(srv.api);
    await a.db.commit([{ store: "members", put: member("m1", "a") }, { store: "members", put: member("m2", "b") }]);
    await a.sync.adopt("7");
    assert.equal((await a.sync.sync()).rejected.length, 1);
    assert.equal((await a.store.all("members")).length, 2);
});

test("another account's data leaves the device; signing out keeps the data", async () => {
    const srv = server();
    const a = device(srv.api);
    await a.sync.adopt("7");
    await a.db.commit([{ store: "members", put: member("m1", "of 7") }]);
    await a.sync.sync();
    await a.sync.release();
    assert.equal((await a.store.all("members")).length, 1);
    assert.equal(await a.sync.adopt("7"), "merged");
    assert.equal(await a.sync.adopt("8"), "replaced");
    assert.equal((await a.store.all("members")).length, 0);
});
