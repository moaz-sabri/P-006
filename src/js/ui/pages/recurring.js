import { h } from "../../foundation/ui/dom.js";
import { t } from "../../i18n.js";
import { today, daysBetween } from "../../domain/dates.js";
import { nextDue, monthlyEquivalent } from "../../domain/recurrence.js";
import { money, card, list, row, stat, dateText, signedAmount } from "../components.js";
import { menu } from "../menu.js";
import { recurringForm, addRecurring, payRecurringForm, editItem, removeItem } from "../forms.js";

export function recurring(ctx) {
    const { data } = ctx;
    const total = type => data.recurring.filter(r => r.type === type && r.active && nextDue(r, data.transactions))
        .reduce((sum, r) => sum + monthlyEquivalent(r), 0);
    const items = data.recurring
        .map(r => ({ r, due: nextDue(r, data.transactions) }))
        .sort((a, b) => (b.r.active - a.r.active) || (a.due ?? "9999").localeCompare(b.due ?? "9999"));

    return [
        h("div.d-flex.justify-content-end.mb-3", {}, addRecurring(ctx)),
        h("div.row.row-cols-2.g-3.mb-3", {},
            stat(t("monthlyCost"), money(ctx, total("expense"))),
            stat(t("monthlyIncome"), money(ctx, total("income")))),
        card(null, list(items.map(({ r, due }) => row({
            lead: ctx.data.categories.find(c => c.id === r.categoryId)?.icon ?? "↻",
            strong: Boolean(r.active && due && daysBetween(today(), due) < 0),
            title: r.title,
            subtitle: [t(r.frequency), !due ? t("ended") : !r.active ? t("paused") : dateText(due)].join(" · "),
            end: signedAmount(ctx, r),
            actions: menu([
                r.active && due && { label: t(r.type === "income" ? "receive" : "pay"), icon: "✓", onclick: () => payRecurringForm(ctx, r) },
                r.active && due && { label: t("skip"), icon: "»", onclick: () => confirm(t("confirmSkip")) && ctx.run(() => ctx.service.skipRecurring(r)) },
                editItem(() => recurringForm(ctx, r)),
                removeItem(ctx, "recurring", r.id)
            ])
        }))))
    ];
}
