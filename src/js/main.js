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

async function start() {
    const db = await openIdb();
    const service = createFinanceService(db);
    const ctx = { db, service, data: null };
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
        if (!document.hidden && !document.querySelector("dialog[open]")) ctx.refresh();
    });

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
        if (!document.hidden) registration.update().catch(() => {});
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
