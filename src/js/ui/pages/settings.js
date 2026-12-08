import { h } from "../../foundation/ui/dom.js";
import { t } from "../../i18n.js";
import { CURRENCIES, decimalsOf, parseAmount, toInput, formatMoney } from "../../domain/money.js";
import { today } from "../../domain/dates.js";
import { STORES } from "../../domain/schema.js";
import { demoOps } from "../../services/demo.js";
import { canInstall, install } from "../install.js";
import { exportJSON, exportCSV, importJSON } from "../../services/backup.js";
import { card, helpCard, list, row, button, toast, dateText } from "../components.js";
import { tip } from "../tip.js";
import { menu } from "../menu.js";
import { categoryForm, memberForm, editItem, removeItem } from "../forms.js";
import { accountCard } from "../account.js";

function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    h("a", { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const labelled = (label, control) => h("label.form-label.d-block.mb-3", {}, label, control);

export function settings(ctx) {
    const { data, service, db } = ctx;
    const s = data.settings;
    // Signed in, a restore or wipe reaches the account and the other devices too.
    const synced = Boolean(ctx.account.user);
    const save = patch => ctx.run(() => service.saveSettings(patch));
    const select = (label, value, options, onchange) => labelled(label,
        h("select.form-select.mt-1", { value, onchange: e => onchange(e.target.value, e.target) }, options.map(([v, text]) => h("option", { value: v }, text))));
    const hasAmounts = ["transactions", "recurring", "debts"].some(k => data[k].length) || data.categories.some(c => c.budget) || s.openingBalance;

    const file = h("input.d-none", {
        type: "file", accept: "application/json,.json",
        onchange: async e => {
            const [chosen] = e.target.files;
            if (chosen && confirm(t(synced ? "confirmRestoreSynced" : "confirmRestore"))) {
                await ctx.run(async () => { await importJSON(db, await chosen.text()); await ctx.seed(); toast(t("restored")); });
            }
            e.target.value = "";
        }
    });

    return [
        card(t("general"),
            select(t("language"), s.lang, [["ar", "العربية"], ["en", "English"]], lang => save({ lang })),
            select(t("theme"), s.theme, ["auto", "light", "dark"].map(v => [v, t(v)]), theme => save({ theme })),
            select(t("currency"), s.currency, CURRENCIES.map(c => [c, c]), (currency, el) => {
                if (hasAmounts && decimalsOf(currency) !== decimalsOf(s.currency)) {
                    el.value = s.currency;
                    return toast(t("currencyLocked"), true);
                }
                save({ currency });
            }),
            labelled(t("openingBalance"), h("input.form-control.mt-1", {
                inputmode: "decimal", value: toInput(s.openingBalance, s.currency),
                onchange: e => {
                    const openingBalance = parseAmount(e.target.value || "0", s.currency);
                    if (openingBalance === null) return toast(t("invalid"), true);
                    save({ openingBalance });
                }
            })),
            "Notification" in window && h("div.form-check", {},
                h("input.form-check-input", {
                    type: "checkbox", id: "notify", checked: s.notify,
                    onchange: async e => save({ notify: e.target.checked && await Notification.requestPermission() === "granted" })
                }),
                h("label.form-check-label", { for: "notify" }, t("notify")))),
        accountCard(ctx),
        canInstall() && helpCard(t("install"), tip("install"), button(t("install"), async () => { await install(); ctx.render(); }, "primary")),
        helpCard(t("categories"), tip("categories"),
            list(data.categories.map(c => row({
                lead: c.icon, title: c.name,
                subtitle: [t(c.type), c.budget && formatMoney(c.budget, s.currency, "en")].filter(Boolean).join(" · "),
                actions: menu([editItem(() => categoryForm(ctx, c)), removeItem(ctx, "categories", c.id)])
            }))),
            button(`+ ${t("add")}`, () => categoryForm(ctx), "primary")),
        helpCard(t("members"), tip("members"),
            list(data.members.map(m => row({ lead: "👤", title: m.name, actions: menu([editItem(() => memberForm(ctx, m)), removeItem(ctx, "members", m.id)]) }))),
            button(`+ ${t("add")}`, () => memberForm(ctx), "primary")),
        helpCard(t("data"), tip("data"),
            h("p.small.text-body-secondary", {}, t("dataHint"), " ", s.lastBackup ? t("lastBackup", dateText(s.lastBackup)) : t("noBackup")),
            file,
            menu([
                {
                    label: t("backup"), icon: "↓", onclick: async () => {
                        download(`pocket-${today()}.json`, exportJSON(await service.load()), "application/json");
                        await save({ lastBackup: today() });
                    }
                },
                { label: t("restore"), icon: "↑", onclick: () => file.click() },
                { label: t("csv"), icon: "≡", onclick: () => download(`pocket-${today()}.csv`, exportCSV(data, v => toInput(v, s.currency)), "text/csv") },
                { label: t("demo"), icon: "✦", onclick: () => confirm(t("confirmDemo")) && ctx.run(async () => {
                    await db.commit(demoOps(decimalsOf(s.currency)));
                    toast(t("saved"));
                }) },
                { label: t("wipe"), icon: "✕", onclick: () => confirm(t(synced ? "confirmWipeSynced" : "confirmWipe")) && ctx.run(async () => {
                    await db.commit([...STORES, "settings"].map(store => ({ store, clear: true })));
                    await ctx.seed();
                }) }
            ], { text: t("manageData"), label: t("manageData") }))
    ];
}
