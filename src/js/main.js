// Composition root: wires storage → service → pages.
import { openIdb } from "./repositories/idb.js";
import { createFinanceService } from "./services/finance.js";
import { setLang, getLang, dir, t } from "./i18n.js";
import { reminders } from "./domain/finance.js";
import { today } from "./domain/dates.js";
import { toast } from "./ui/components.js";
import { transactionForm, debtForm } from "./ui/forms.js";
import { watchInstall } from "./ui/install.js";
import { dashboard } from "./ui/pages/dashboard.js";
import { transactions } from "./ui/pages/transactions.js";
import { recurring } from "./ui/pages/recurring.js";
import { debts } from "./ui/pages/debts.js";
import { shopping } from "./ui/pages/shopping.js";
import { reports } from "./ui/pages/reports.js";
import { settings } from "./ui/pages/settings.js";
import { help } from "./ui/pages/help.js";
import { tip } from "./ui/tip.js";
import { icon } from "./foundation/ui/icons.js";
import { navLink, pageHead } from "./foundation/ui/components.js";
import { createTheme } from "./foundation/theme.js";
import { registerPwa } from "./foundation/pwa.js";
import { STORES, clean } from "./domain/schema.js";
import { cleanSettings } from "./services/backup.js";
import { tracked, createSync } from "./foundation/sync.js";
import * as account from "./foundation/account.js";

// Maps, not objects: the URL hash must never reach inherited keys such as "constructor".
const PAGES = new Map(Object.entries({ dashboard, transactions, shopping, recurring, debts, reports, settings, help }));
// Icons of the nav (shared Foundation set).
const ICONS = { dashboard: "home", transactions: "swap", shopping: "cart", recurring: "repeat", debts: "wallet", reports: "chart", settings: "settings" };
// The guide topic behind each page's "?". Help itself sits in the header, not in the tabs.
const PAGE_TIPS = { dashboard: "start", transactions: "transactions", shopping: "shopping", recurring: "recurring", debts: "debts", reports: "reports", settings: "data" };
// Targets of the manifest shortcuts: #add-…
const QUICK = new Map(Object.entries({
    "add-expense": ctx => transactionForm(ctx, { type: "expense" }),
    "add-income": ctx => transactionForm(ctx, { type: "income" }),
    "add-i-owe": ctx => debtForm(ctx, { direction: "i_owe" }),
    "add-owed-to-me": ctx => debtForm(ctx, { direction: "owed_to_me" })
}));
const appTheme = createTheme();
// Synced with the account: the records, and settings (currency and opening balance are data).
const SYNCED = [...STORES, "settings"];
const SYNC_DELAY = 2000;
const SYNC_EVERY = 60000;
const AUTH_ERRORS = ["state", "failed", "unavailable", "expired", "denied"];

async function start() {
    const store = await openIdb();
    const local = tracked(store, { stores: SYNCED });
    const sync = createSync({ store, api: account.api, stores: SYNCED, clean: (s, data) => s === "settings" ? cleanSettings(data) : clean(s, data) });
    let syncTimer = 0;
    // Every committed change is noted for sync, and synced soon when signed in.
    const db = {
        all: store.all,
        commit: async ops => {
            if (await local.commit(ops) && ctx.account.user) {
                clearTimeout(syncTimer);
                syncTimer = setTimeout(runSync, SYNC_DELAY);
            }
        }
    };
    const service = createFinanceService(db);
    const ctx = { db, service, data: null, account: { enabled: false, user: null, offline: false, pending: 0, lastSync: 0 } };
    const idle = () => !document.querySelector("dialog[open]");
    const current = () => {
        const name = location.hash.slice(1).split("/")[0];
        return PAGES.has(name) ? name : "dashboard";
    };

    function applyAppearance() {
        const { lang, theme } = ctx.data.settings;
        setLang(lang);
        document.documentElement.lang = getLang();
        document.documentElement.dir = dir();
        appTheme.set(theme);
        // setLang() also switches <link id="app-css"> between app.css and app.rtl.css (Foundation).
    }

    let shown = "";
    ctx.render = () => {
        const name = current();
        document.getElementById("nav").replaceChildren(...[...PAGES.keys()].filter(key => key !== "help").map(key =>
            navLink(`#${key}`, t(key), icon(ICONS[key]), key === name)));
        document.title = `${t(name)} · Pocket`;
        const helpLink = document.getElementById("help-link");
        helpLink.textContent = dir() === "rtl" ? "؟" : "?";
        helpLink.setAttribute("aria-label", t("help"));
        helpLink.classList.toggle("active", name === "help");
        document.getElementById("main").replaceChildren(
            pageHead(t(name), PAGE_TIPS[name] && tip(PAGE_TIPS[name])), ...[PAGES.get(name)(ctx)].flat(Infinity).filter(Boolean));
        const topic = name === "help" && document.getElementById(`help-${location.hash.split("/")[1]}`);
        if (topic) topic.scrollIntoView({ block: "center" });
        else if (name !== shown) scrollTo(0, 0);
        shown = name;
    };
    ctx.refresh = async () => {
        ctx.data = await service.load();
        applyAppearance();
        ctx.render();
    };
    ctx.run = async action => {
        try { await action(); } catch (e) { console.error(e); toast(t("failed"), true); }
        await ctx.refresh();
    };
    ctx.seed = () => service.seed(id => t(`cat_${id}`));

    // Optional account: pull/push now and then; the app never waits for it.
    async function syncState() {
        ctx.account.pending = await sync.pending();
        ctx.account.lastSync = (await sync.meta()).at;
    }
    async function runSync(manual = false) {
        if (!ctx.account.user) return;
        let applied = false;
        try {
            const result = await sync.sync();
            ctx.account.offline = false;
            if (result?.rejected.length) toast(t("sync.limit", result.rejected.length), true);
            else if (manual) toast(t("sync.done"));
            applied = Boolean(result?.applied);
        } catch (e) {
            ctx.account.offline = e.status === 0;
            if (e.status === 401) {
                ctx.account.user = null;
                await sync.release();
                toast(t("account.error.expired"), true);
            } else if (manual) {
                toast(t(ctx.account.offline ? "account.offline" : "sync.failed"), true);
            }
            if (e.status !== 0 && e.status !== 401) console.warn("sync failed:", e.code);
        }
        await syncState();
        if (!idle()) return;
        if (applied) await ctx.refresh();   // settings may have changed too (language, theme)
        else ctx.render();
    }
    ctx.sync = {
        now: () => runSync(true),
        login: account.login,
        async logout() {
            // A failed last sync is not fatal: pending() below still warns about unsent changes.
            await sync.sync().catch((error) => console.warn("[sync] final sync before logout failed", error));
            const pending = await sync.pending();
            if (pending && !confirm(t("account.logoutPending", pending))) return;
            try {
                await account.logout();
            } catch (e) {
                if (e.status === 0) return toast(t("account.offline"), true);
            }
            await sync.release();
            ctx.account.user = null;
            toast(t("account.signedOut"));
            ctx.render();
        }
    };
    async function initAccount() {
        const back = account.takeReturn();
        try {
            Object.assign(ctx.account, await account.status(), { offline: false });
        } catch {
            ctx.account.offline = Boolean((await sync.meta()).owner);
            return;
        }
        if (ctx.account.user) {
            if (await sync.adopt(String(ctx.account.user.id)) === "replaced") {
                toast(t("account.replaced"));
                await ctx.seed();   // the defaults come back (fill-only); the account's own data follows
            }
            await runSync();
        } else if ((await sync.meta()).cursor !== null) {
            await sync.release();   // the session ended elsewhere: stay local
        }
        if (back === "signed_in") toast(t("account.signedIn"));
        else if (back) toast(t(`account.error.${AUTH_ERRORS.includes(back) ? back : "failed"}`), true);
        await syncState();
        if (idle()) await ctx.refresh();
    }

    await ctx.seed();
    await ctx.refresh();
    const quick = () => {
        const action = QUICK.get(location.hash.slice(1));
        if (!action) return;
        history.replaceState(null, "", "#dashboard");
        ctx.render();
        document.querySelector("dialog[open]")?.close();
        action(ctx);
    };
    addEventListener("hashchange", () => { ctx.render(); quick(); });
    watchInstall(() => { if (!document.querySelector("dialog[open]")) ctx.render(); });
    quick();
    // Other tabs may have changed the data while this one was hidden.
    addEventListener("visibilitychange", () => {
        if (!document.hidden && idle()) ctx.refresh().then(() => runSync());
    });

    initAccount().catch(e => console.warn(e));
    addEventListener("online", () => runSync());
    setInterval(() => { if (!document.hidden) runSync(); }, SYNC_EVERY);

    // Ask the browser not to evict the database under storage pressure.
    navigator.storage?.persist?.();
    autoUpdate();
    notifyDue(ctx.data);
}

// A changed build brings a new sw.js: look for it on every return to the app and apply it,
// unless a form is open (an open form is never thrown away; the next opening gets the new files).
function autoUpdate() {
    const pwa = registerPwa({ onUpdate: update => { if (!document.querySelector("dialog[open]")) update(); } });
    pwa.ready.then(registration => registration && addEventListener("visibilitychange", () => {
        if (!document.hidden) registration.update().catch(() => {}); // offline: the next visit retries
    }));
}

// One notification per day. Real background push needs a server (see ROADMAP).
async function notifyDue(data) {
    if (!data.settings.notify || !("Notification" in window) || Notification.permission !== "granted") return;
    try {
        if (localStorage.getItem("p006.notified") === today()) return;
        const due = reminders(data, today());
        if (!due.length) return;
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification(t("attention"), {
            body: due.slice(0, 4).map(d => d.item.title || d.item.person).join("\n"), tag: "pocket-due"
        });
        localStorage.setItem("p006.notified", today());
    } catch (e) { console.warn(e); }
}

start().catch(e => {
    console.error(e);
    document.getElementById("main").textContent = "Pocket could not open its local database. تعذر فتح قاعدة البيانات المحلية.";
});
