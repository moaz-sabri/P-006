import { h } from "../dom.js";
import { t } from "../../i18n/index.js";
import { debtStatus, debtSummary } from "../../domain/finance.js";
import { money, card, list, row, stat, bar, button, dateText, empty } from "../components.js";
import { debtForm, paymentForm, removeButton } from "../forms.js";

export function debts(ctx) {
    const { data } = ctx;
    const summary = debtSummary(data.debts, data.payments);
    const items = data.debts.map(d => ({ d, s: debtStatus(d, data.payments) }))
        .sort((a, b) => (a.s.settled - b.s.settled) || (a.d.dueDate || "9999").localeCompare(b.d.dueDate || "9999"));

    return [
        h("div.d-flex.justify-content-end.mb-3", {}, button(`+ ${t("add")}`, () => debtForm(ctx), "primary")),
        h("div.row.row-cols-2.g-3.mb-3", {},
            stat(t("iOwe"), money(ctx, summary.i_owe), "text-danger"),
            stat(t("owedToMe"), money(ctx, summary.owed_to_me), "text-success")),
        !items.length && card(null, empty()),
        items.map(({ d, s }) => {
            const payments = data.payments.filter(p => p.debtId === d.id).sort((a, b) => b.date.localeCompare(a.date));
            return card(null,
                h("div.d-flex.justify-content-between.gap-2.mb-2", {},
                    h("div", {}, h("strong", {}, d.person), " ", h("span.badge", { class: d.direction === "i_owe" ? "text-bg-danger" : "text-bg-success" }, t(d.direction === "i_owe" ? "iOwe" : "owedToMe")),
                        h("div.small.text-body-secondary", {}, [d.title, d.dueDate && dateText(d.dueDate)].filter(Boolean).join(" · "))),
                    h("div.text-end", {}, h("div.small.text-body-secondary", {}, s.settled ? t("settled") : t("remaining")),
                        h("strong", {}, money(ctx, s.remaining)), h("div.small", {}, "/ ", money(ctx, d.amount)))),
                bar(s.paid / d.amount, "#198754", d.person),
                payments.length > 0 && h("details.mt-2", {}, h("summary.small", {}, `${t("payments")} (${payments.length})`),
                    list(payments.map(p => row({ title: dateText(p.date), subtitle: p.note, end: money(ctx, p.amount), actions: removeButton(ctx, "payments", p.id) })))),
                h("div.d-flex.gap-2.mt-3", {},
                    !s.settled && button(`+ ${t("payment")}`, () => paymentForm(ctx, d, s.remaining), "outline-primary"),
                    button(t("edit"), () => debtForm(ctx, d)),
                    removeButton(ctx, "debts", d.id)));
        })
    ];
}
