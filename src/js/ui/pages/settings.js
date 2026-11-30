import { h } from "../dom.js";
import { t } from "../../i18n/index.js";
import { CURRENCIES, decimalsOf, parseAmount, toInput, formatMoney } from "../../domain/money.js";
import { today } from "../../domain/dates.js";
import { STORES } from "../../domain/schema.js";
import { exportJSON, exportCSV, importJSON } from "../../services/backup.js";
import { card, list, row, button, toast, dateText } from "../components.js";
import { categoryForm, memberForm, removeButton } from "../forms.js";

function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    h("a", { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const labelled = (label, control) => h("label.form-label.d-block.mb-3", {}, label, control);

export function settings(ctx) {
    const { data, service, db } = ctx;
    const s = data.settings;
    const save = patch => ctx.run(() => service.saveSettings(patch));
    const select = (label, value, options, onchange) => labelled(label,
        h("select.form-select.mt-1", { value, onchange: e => onchange(e.target.value, e.target) }, options.map(([v, text]) => h("option", { value: v }, text))));
    const hasAmounts = ["transactions", "recurring", "debts"].some(k => data[k].length) || data.categories.some(c => c.budget) || s.openingBalance;

    const file = h("input.d-none", {
        type: "file", accept: "application/json,.json",
        onchange: async e => {
            const [chosen] = e.target.files;
            if (chosen && confirm(t("confirmRestore"))) {
                await ctx.run(async () => { await importJSON(db, await chosen.text()); toast(t("restored")); });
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
        card(t("categories"),
            list(data.categories.map(c => row({
                color: c.color, title: `${c.icon ?? "🏷️"} ${c.name}`,
                subtitle: [t(c.type), c.budget && formatMoney(c.budget, s.currency, "en")].filter(Boolean).join(" · "),
                actions: [button(t("edit"), () => categoryForm(ctx, c)), removeButton(ctx, "categories", c.id)]
            }))),
            button(`+ ${t("add")}`, () => categoryForm(ctx), "primary")),
        card(t("members"),
            list(data.members.map(m => row({ title: m.name, actions: [button(t("edit"), () => memberForm(ctx, m)), removeButton(ctx, "members", m.id)] }))),
            button(`+ ${t("add")}`, () => memberForm(ctx), "primary")),
        card(t("data"),
            h("p.small.text-body-secondary", {}, t("dataHint"), " ", s.lastBackup ? t("lastBackup", dateText(s.lastBackup)) : t("noBackup")),
            h("div.d-flex.flex-wrap.gap-2", {},
                button(t("backup"), async () => {
                    download(`pocket-${today()}.json`, exportJSON(await service.load()), "application/json");
                    await save({ lastBackup: today() });
                }, "primary"),
                button(t("restore"), () => file.click()), file,
                button(t("csv"), () => download(`pocket-${today()}.csv`, exportCSV(data, v => toInput(v, s.currency)), "text/csv")),
                button(t("wipe"), () => confirm(t("confirmWipe")) && ctx.run(async () => {
                    await db.commit([...STORES, "settings"].map(store => ({ store, clear: true })));
                    await ctx.seed();
                }), "outline-danger")))
    ];
}
