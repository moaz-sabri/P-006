// Composition root: wires storage → service → pages.
import { openIdb } from "./data/idb.js";
import { createFinanceService } from "./services/finance.js";
import { setLang, getLang, dir, t } from "./i18n/index.js";
import { reminders } from "./domain/finance.js";
import { today } from "./domain/dates.js";
import { h } from "./ui/dom.js";
import { toast } from "./ui/components.js";
import { dashboard } from "./ui/pages/dashboard.js";
import { transactions } from "./ui/pages/transactions.js";
import { recurring } from "./ui/pages/recurring.js";
import { debts } from "./ui/pages/debts.js";
import { reports } from "./ui/pages/reports.js";
import { settings } from "./ui/pages/settings.js";

const PAGES = { dashboard, transactions, recurring, debts, reports, settings };
const dark = matchMedia("(prefers-color-scheme: dark)");

async function start() {
    const db = await openIdb();
    const service = createFinanceService(db);
    const ctx = { db, service, data: null };
    const current = () => PAGES[location.hash.slice(1)] ? location.hash.slice(1) : "dashboard";

    function applyAppearance() {
        const { lang, theme } = ctx.data.settings;
        setLang(lang);
        document.documentElement.lang = getLang();
        document.documentElement.dir = dir();
        document.documentElement.dataset.bsTheme = theme === "auto" ? (dark.matches ? "dark" : "light") : theme;
        document.getElementById("styles").setAttribute("href", dir() === "rtl" ? "app.rtl.css" : "app.css");
    }

    ctx.render = () => {
        const name = current();
        document.getElementById("nav").replaceChildren(...Object.keys(PAGES).map(key =>
            h("a.nav-link", { href: `#${key}`, class: key === name ? "active" : "", "aria-current": key === name && "page" }, t(key))));
        document.title = `${t(name)} · Pocket`;
        document.getElementById("main").replaceChildren(
            h("h1.h4.mb-3", {}, t(name)), ...[PAGES[name](ctx)].flat(Infinity).filter(Boolean));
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
    addEventListener("hashchange", ctx.render);
    dark.addEventListener("change", applyAppearance);
    // Other tabs may have changed the data while this one was hidden.
    addEventListener("visibilitychange", () => {
        if (!document.hidden && !document.querySelector("dialog[open]")) ctx.refresh();
    });

    // Ask the browser not to evict the database under storage pressure.
    navigator.storage?.persist?.();
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
    notifyDue(ctx.data);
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
