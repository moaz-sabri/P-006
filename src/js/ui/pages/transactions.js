import { h } from "../../foundation/ui/dom.js";
import { t, locale } from "../../i18n.js";
import { today, monthOf, shiftMonth, fromISO } from "../../domain/dates.js";
import { totals, inMonth } from "../../domain/finance.js";
import { money, card, list, stat } from "../components.js";
import { addTransaction } from "../forms.js";
import { transactionRow } from "../rows.js";

// View state survives re-renders.
const view = { month: monthOf(today()), type: "", query: "" };

// Every month from the oldest record to now, newest first.
export function monthPicker(state, ctx) {
    let first = shiftMonth(monthOf(today()), -11);
    for (const x of ctx.data.transactions) if (monthOf(x.date) < first) first = monthOf(x.date);
    let last = monthOf(today());
    for (const x of ctx.data.transactions) if (monthOf(x.date) > last) last = monthOf(x.date);
    const months = [];
    for (let m = last; m >= first && months.length < 600; m = shiftMonth(m, -1)) months.push(m);
    return h("select.form-select.month-select", { "aria-label": t("month"), value: state.month, onchange: e => { state.month = e.target.value; ctx.render(); } },
        months.map(m => h("option", { value: m }, fromISO(`${m}-01`).toLocaleDateString(locale(), { month: "long", year: "numeric" }))));
}

export function transactions(ctx) {
    const month = inMonth(ctx.data.transactions, view.month);
    const sums = totals(month);
    const results = h("div");
    // Only the list re-renders while typing, so the search box keeps focus.
    const draw = () => {
        const q = view.query.trim().toLowerCase();
        const rows = month
            .filter(x => (!view.type || x.type === view.type) && (!q || `${x.title} ${x.note}`.toLowerCase().includes(q)))
            .sort((a, b) => b.date.localeCompare(a.date));
        results.replaceChildren(list(rows.map(x => transactionRow(ctx, x, true))));
    };
    draw();

    return [
        h("div.d-flex.flex-wrap.justify-content-between.gap-2.mb-3", {}, monthPicker(view, ctx),
            addTransaction(ctx)),
        h("div.row.row-cols-1.row-cols-sm-3.g-3.mb-3", {},
            stat(t("income"), money(ctx, sums.income)),
            stat(t("expense"), money(ctx, sums.expense)),
            stat(t("net"), money(ctx, sums.net, { signed: true }))),
        card(null,
            h("div.row.g-2.mb-2", {},
                h("div.col-8", {}, h("input.form-control", { type: "search", placeholder: t("search"), "aria-label": t("search"), value: view.query, oninput: e => { view.query = e.target.value; draw(); } })),
                h("div.col-4", {}, h("select.form-select", { "aria-label": t("type"), value: view.type, onchange: e => { view.type = e.target.value; draw(); } },
                    h("option", { value: "" }, t("all")), h("option", { value: "income" }, t("income")), h("option", { value: "expense" }, t("expense"))))),
            results)
    ];
}
