import { h } from "../dom.js";
import { t } from "../../i18n/index.js";
import { today, daysBetween } from "../../domain/dates.js";
import { nextDue, monthlyEquivalent } from "../../domain/recurrence.js";
import { money, card, list, row, stat, button, dateText, signedAmount } from "../components.js";
import { recurringForm, payRecurringForm, removeButton } from "../forms.js";

export function recurring(ctx) {
    const { data } = ctx;
    const total = type => data.recurring.filter(r => r.type === type && r.active && nextDue(r, data.transactions))
        .reduce((sum, r) => sum + monthlyEquivalent(r), 0);
    const items = data.recurring
        .map(r => ({ r, due: nextDue(r, data.transactions) }))
        .sort((a, b) => (b.r.active - a.r.active) || (a.due ?? "9999").localeCompare(b.due ?? "9999"));

    return [
        h("div.d-flex.justify-content-end.mb-3", {}, button(`+ ${t("add")}`, () => recurringForm(ctx), "primary")),
        h("div.row.row-cols-2.g-3.mb-3", {},
            stat(t("monthlyCost"), money(ctx, total("expense")), "text-danger"),
            stat(t("monthlyIncome"), money(ctx, total("income")), "text-success")),
        card(null, list(items.map(({ r, due }) => row({
            color: !r.active || !due ? "#adb5bd" : daysBetween(today(), due) < 0 ? "#dc3545" : "#198754",
            title: r.title,
            subtitle: [t(r.frequency), !due ? t("ended") : !r.active ? t("paused") : dateText(due)].join(" · "),
            end: signedAmount(ctx, r),
            actions: [
                r.active && due && button(t(r.type === "income" ? "receive" : "pay"), () => payRecurringForm(ctx, r), "outline-primary"),
                r.active && due && button(t("skip"), () => confirm(t("confirmSkip")) && ctx.run(() => ctx.service.skipRecurring(r))),
                button(t("edit"), () => recurringForm(ctx, r)),
                removeButton(ctx, "recurring", r.id)
            ]
        }))))
    ];
}
