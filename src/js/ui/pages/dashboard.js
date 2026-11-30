import { h } from "../dom.js";
import { t } from "../../i18n/index.js";
import { today, monthOf } from "../../domain/dates.js";
import { balance, totals, inMonth, debtSummary, reminders, budgetStatus } from "../../domain/finance.js";
import { money, card, list, row, stat, bar, button, dateText } from "../components.js";
import { transactionForm, payRecurringForm } from "../forms.js";
import { transactionRow } from "../rows.js";

const when = days => days < 0 ? t("overdue", -days) : days === 0 ? t("dueToday") : t("dueIn", days);

export function dashboard(ctx) {
    const { data } = ctx;
    const month = inMonth(data.transactions, monthOf(today()));
    const sums = totals(month);
    const debts = debtSummary(data.debts, data.payments);
    const due = reminders(data, today());
    const budgets = budgetStatus(data.categories, month);
    const recent = [...data.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

    return [
        h("div.card.hero.mb-3", {}, h("div.card-body.d-flex.flex-wrap.justify-content-between.align-items-center.gap-3", {},
            h("div", {}, h("div.small.opacity-75", {}, t("balance")), h("div.display-6.fw-bold", {}, money(ctx, balance(data, data.settings.openingBalance)))),
            h("button.btn.btn-light", { type: "button", onclick: () => transactionForm(ctx) }, `+ ${t("add")}`))),
        h("div.row.row-cols-2.row-cols-lg-4.g-3.mb-3", {},
            stat(`${t("income")} · ${t("thisMonth")}`, money(ctx, sums.income), "text-success"),
            stat(`${t("expense")} · ${t("thisMonth")}`, money(ctx, sums.expense), "text-danger"),
            stat(t("iOwe"), money(ctx, debts.i_owe)),
            stat(t("owedToMe"), money(ctx, debts.owed_to_me))),
        h("div.row.g-3", {},
            h("div.col-lg-6", {},
                card(t("attention"), due.length ? list(due.map(d => row({
                    color: d.days < 0 ? "#dc3545" : "#ffc107",
                    title: d.kind === "debt" ? `${d.item.person} (${t(d.item.direction === "i_owe" ? "iOwe" : "owedToMe")})` : d.item.title,
                    subtitle: `${dateText(d.date)} · ${when(d.days)}`,
                    end: money(ctx, d.amount),
                    actions: d.kind === "recurring"
                        ? button(t(d.item.type === "income" ? "receive" : "pay"), () => payRecurringForm(ctx, d.item), "outline-primary")
                        : h("a.btn.btn-sm.btn-outline-primary", { href: "#debts" }, t("debts"))
                }))) : h("p.text-body-secondary.mb-0", {}, t("allClear"))),
                budgets.length > 0 && card(t("budgets"), budgets.map(b => h("div.mb-3", {},
                    h("div.d-flex.justify-content-between.small", {}, h("span", {}, b.category.name),
                        h("span", { class: b.ratio > 1 ? "text-danger fw-bold" : "" }, money(ctx, b.spent), " / ", money(ctx, b.category.budget))),
                    bar(b.ratio, b.ratio > 1 ? "#dc3545" : b.category.color, b.category.name))))),
            h("div.col-lg-6", {}, card(t("recent"), list(recent.map(x => transactionRow(ctx, x))))))
    ];
}
