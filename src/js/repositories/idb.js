// IndexedDB adapter. Interface: all(store), commit(ops). A commit is atomic.
import { STORES } from "../domain/schema.js";

// outbox + sync: optional account sync (pending changes, owner and cursor).
const ALL = [...STORES, "settings", "outbox", "sync"];
const done = req => new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
});

export async function openIdb(name = "p006") {
    const req = indexedDB.open(name, 3);
    // Schema changes: bump the version. Missing stores are created for old and new databases.
    // (Version 2 added the shopping stores, 3 the sync stores.)
    req.onupgradeneeded = () => ALL.filter(s => !req.result.objectStoreNames.contains(s))
        .forEach(s => req.result.createObjectStore(s, { keyPath: "id" }));
    const db = await done(req);
    db.onversionchange = () => db.close();
    return {
        all: store => done(db.transaction(store).objectStore(store).getAll()),
        commit: ops => new Promise((resolve, reject) => {
            if (!ops.length) return resolve();
            const tx = db.transaction([...new Set(ops.map(o => o.store))], "readwrite");
            tx.oncomplete = () => resolve();
            tx.onabort = tx.onerror = () => reject(tx.error);
            for (const { store, put, remove, clear } of ops) {
                const s = tx.objectStore(store);
                if (clear) s.clear();
                else if (put) s.put(put);
                else s.delete(remove);
            }
        })
    };
}
