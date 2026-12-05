import { h } from "../../foundation/ui/dom.js";
import { t } from "../../i18n.js";
import { today, monthOf } from "../../domain/dates.js";
import { balance, totals, inMonth, debtSummary, reminders, budgetStatus } from "../../domain/finance.js";
import { money, card, helpCard, list, row, stat, bar, dateText } from "../components.js";
import { addTransaction, payRecurringForm } from "../forms.js";
import { menu } from "../menu.js";
import { tip } from "../tip.js";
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
            h("div", {}, h("div.small", {}, h("span.opacity-75", {}, t("balance")), " ", tip("balance")), h("div.display-6.fw-bold", {}, money(ctx, balance(data, data.settings.openingBalance)))),
            addTransaction(ctx))),
        h("div.row.row-cols-2.row-cols-lg-4.g-3.mb-3", {},
            stat(`${t("income")} · ${t("thisMonth")}`, money(ctx, sums.income)),
            stat(`${t("expense")} · ${t("thisMonth")}`, money(ctx, sums.expense)),
            stat(t("iOwe"), money(ctx, debts.i_owe)),
            stat(t("owedToMe"), money(ctx, debts.owed_to_me))),
        h("div.row.g-3", {},
            h("div.col-lg-6", {},
                helpCard(t("attention"), tip("reminders"), due.length ? list(due.map(d => row({
                    lead: d.days < 0 ? "!" : "◷", strong: d.days < 0,
                    title: d.kind === "debt" ? `${d.item.person} (${t(d.item.direction === "i_owe" ? "iOwe" : "owedToMe")})` : d.item.title,
                    subtitle: `${dateText(d.date)} · ${when(d.days)}`,
                    end: money(ctx, d.amount),
                    actions: d.kind === "recurring"
                        ? menu([{ label: t(d.item.type === "income" ? "receive" : "pay"), icon: "✓", onclick: () => payRecurringForm(ctx, d.item) }])
                        : menu([{ label: t("debts"), icon: "→", onclick: () => { location.hash = "debts"; } }])
                }))) : h("p.text-body-secondary.mb-0", {}, t("allClear"))),
                budgets.length > 0 && helpCard(t("budgets"), tip("categories"), budgets.map(b => h("div.mb-3", {},
                    h("div.d-flex.justify-content-between.small", {}, h("span", {}, b.category.name),
                        h("span", { class: b.ratio > 1 && "fw-bold" }, money(ctx, b.spent), " / ", money(ctx, b.category.budget))),
                    bar(b.ratio, b.category.name, b.ratio > 1))))),
            h("div.col-lg-6", {}, card(t("recent"), list(recent.map(x => transactionRow(ctx, x))))))
    ];
}
