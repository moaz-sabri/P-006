import { h } from "../../foundation/ui/dom.js";
import { t, locale } from "../../i18n.js";
import { today, monthOf, fromISO } from "../../domain/dates.js";
import { totals, inMonth, spendingBy, monthlySeries } from "../../domain/finance.js";
import { money, card, stat, bar, empty } from "../components.js";
import { monthPicker } from "./transactions.js";

const view = { month: monthOf(today()) };

export function reports(ctx) {
    const { data } = ctx;
    const month = inMonth(data.transactions, view.month);
    const sums = totals(month);
    const series = monthlySeries(data.transactions, view.month);
    const max = Math.max(1, ...series.flatMap(s => [s.income, s.expense]));
    const days = view.month === monthOf(today()) ? Number(today().slice(8))
        : new Date(Number(view.month.slice(0, 4)), Number(view.month.slice(5)), 0).getDate();

    const breakdown = (field, items) => {
        const rows = spendingBy(month, field);
        return rows.length ? rows.map(({ id, amount }) => {
            const item = items.find(x => x.id === id);
            const name = item?.name ?? t("none");
            return h("div.mb-3", {},
                h("div.d-flex.justify-content-between.small", {}, h("span", {}, name),
                    h("span", {}, money(ctx, amount), ` · ${Math.round(amount / sums.expense * 100)}%`)),
                bar(amount / sums.expense, name));
        }) : empty();
    };

    const column = (value, tone, label) => h("div.chart-bar", { class: tone, style: `height:${value / max * 100}%`, title: label });

    return [
        h("div.mb-3", {}, monthPicker(view, ctx)),
        h("div.row.row-cols-1.row-cols-sm-3.g-3.mb-3", {},
            stat(t("net"), money(ctx, sums.net, { signed: true })),
            stat(t("savingRate"), sums.income ? `${Math.round(sums.net / sums.income * 100)}%` : "—"),
            stat(t("dailyAverage"), money(ctx, Math.round(sums.expense / days)))),
        card(t("last6"),
            h("div.legend", {}, h("span.key.is-income"), t("income"), h("span.key.is-expense"), t("expense")),
            h("div.chart", { "aria-hidden": "true" }, series.map(s => h("div.chart-group", {},
                h("div.chart-bars", {}, column(s.income, "is-income", t("income")), column(s.expense, "is-expense", t("expense"))),
                h("small", {}, fromISO(`${s.month}-01`).toLocaleDateString(locale(), { month: "short" }))))),
            h("table.table.table-sm.small.mt-3.mb-0", {},
                h("thead", {}, h("tr", {}, ["month", "income", "expense", "net"].map(k => h("th", {}, t(k))))),
                h("tbody", {}, series.map(s => h("tr", {}, h("td", {}, s.month),
                    h("td", {}, money(ctx, s.income)), h("td", {}, money(ctx, s.expense)), h("td", {}, money(ctx, s.net, { signed: true }))))))),
        h("div.row.g-3", {},
            h("div.col-lg-6", {}, card(t("byCategory"), breakdown("categoryId", data.categories))),
            data.members.length > 0 && h("div.col-lg-6", {}, card(t("byMember"), breakdown("memberId", data.members))))
    ];
}
