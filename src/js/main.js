// Composition root: wires storage → service → pages.
import { openIdb } from "./data/idb.js";
import { createFinanceService } from "./services/finance.js";
import { setLang, getLang, dir, t } from "./i18n/index.js";
import { reminders } from "./domain/finance.js";
import { today } from "./domain/dates.js";
import { h } from "./ui/dom.js";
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

const PAGES = { dashboard, transactions, shopping, recurring, debts, reports, settings, help };
// The guide topic behind each page's "?". Help itself sits in the header, not in the tabs.
const PAGE_TIPS = { dashboard: "start", transactions: "transactions", shopping: "shopping", recurring: "recurring", debts: "debts", reports: "reports", settings: "data" };
// Targets of the manifest shortcuts: #add-…
const QUICK = {
    "add-expense": ctx => transactionForm(ctx, { type: "expense" }),
    "add-income": ctx => transactionForm(ctx, { type: "income" }),
    "add-i-owe": ctx => debtForm(ctx, { direction: "i_owe" }),
    "add-owed-to-me": ctx => debtForm(ctx, { direction: "owed_to_me" })
};
const dark = matchMedia("(prefers-color-scheme: dark)");

async function start() {
    const db = await openIdb();
    const service = createFinanceService(db);
    const ctx = { db, service, data: null };
    const current = () => {
        const name = location.hash.slice(1).split("/")[0];
        return PAGES[name] ? name : "dashboard";
    };

    function applyAppearance() {
        const { lang, theme } = ctx.data.settings;
        setLang(lang);
        document.documentElement.lang = getLang();
        document.documentElement.dir = dir();
        document.documentElement.dataset.bsTheme = theme === "auto" ? (dark.matches ? "dark" : "light") : theme;
        const styles = document.getElementById("styles");
        const file = dir() === "rtl" ? "app.rtl.css" : "app.css";
        // Same version query as the one the build wrote into index.html.
        const href = file + new URL(styles.href).search;
        if (styles.getAttribute("href") !== href) styles.setAttribute("href", href);
    }

    let shown = "";
    ctx.render = () => {
        const name = current();
        document.getElementById("nav").replaceChildren(...Object.keys(PAGES).filter(key => key !== "help").map(key =>
            h("a.nav-link", { href: `#${key}`, class: key === name ? "active" : "", "aria-current": key === name && "page" }, t(key))));
        document.title = `${t(name)} · Pocket`;
        const helpLink = document.getElementById("help-link");
        helpLink.textContent = dir() === "rtl" ? "؟" : "?";
        helpLink.setAttribute("aria-label", t("help"));
        helpLink.classList.toggle("active", name === "help");
        document.getElementById("main").replaceChildren(
            h("h1.h4.mb-3", {}, t(name), " ", PAGE_TIPS[name] && tip(PAGE_TIPS[name])), ...[PAGES[name](ctx)].flat(Infinity).filter(Boolean));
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
        const action = QUICK[location.hash.slice(1)];
        if (!action) return;
        history.replaceState(null, "", "#dashboard");
        ctx.render();
        document.querySelector("dialog[open]")?.close();
        action(ctx);
    };
    addEventListener("hashchange", () => { ctx.render(); quick(); });
    watchInstall(() => { if (!document.querySelector("dialog[open]")) ctx.render(); });
    quick();
    dark.addEventListener("change", applyAppearance);
    // Other tabs may have changed the data while this one was hidden.
    addEventListener("visibilitychange", () => {
        if (!document.hidden && !document.querySelector("dialog[open]")) ctx.refresh();
    });

    // Ask the browser not to evict the database under storage pressure.
    navigator.storage?.persist?.();
    if ("serviceWorker" in navigator) autoUpdate();
    notifyDue(ctx.data);
}

// A changed build brings a new sw.js: look for it on every return to the app,
// and reload once it takes over so the page never stays on old files.
function autoUpdate() {
    const { serviceWorker } = navigator;
    // The very first install also takes control; that one needs no reload.
    let controlled = Boolean(serviceWorker.controller);
    serviceWorker.addEventListener("controllerchange", () => {
        // An open form is never thrown away; the next opening gets the new files.
        if (controlled && !document.querySelector("dialog[open]")) location.reload();
        controlled = true;
    });
    serviceWorker.register("sw.js", { updateViaCache: "none" }).then(registration =>
        addEventListener("visibilitychange", () => {
            if (!document.hidden) registration.update().catch(() => {});
        }));
}

// One notification per day. Real background push needs a server (see ROADMAP).
async function notifyDue(data) {
    if (!data.settings.notify || !("Notification" in window) || Notification.permission !== "granted") return;
    try {
        if (localStorage.getItem("notified") === today()) return;
        const due = reminders(data, today());
        if (!due.length) return;
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification(t("attention"), {
            body: due.slice(0, 4).map(d => d.item.title || d.item.person).join("\n"), tag: "pocket-due"
        });
        localStorage.setItem("notified", today());
    } catch (e) { console.warn(e); }
}

start().catch(e => {
    console.error(e);
    document.getElementById("main").textContent = "Pocket could not open its local database. تعذر فتح قاعدة البيانات المحلية.";
});
