import { h } from "../../foundation/ui/dom.js";
import { t } from "../../i18n.js";
import { debtStatus, debtSummary } from "../../domain/finance.js";
import { money, card, list, row, stat, bar, dateText, empty } from "../components.js";
import { menu } from "../menu.js";
import { debtForm, addDebt, paymentForm, editItem, removeItem } from "../forms.js";

export function debts(ctx) {
    const { data } = ctx;
    const summary = debtSummary(data.debts, data.payments);
    const items = data.debts.map(d => ({ d, s: debtStatus(d, data.payments) }))
        .sort((a, b) => (a.s.settled - b.s.settled) || (a.d.dueDate || "9999").localeCompare(b.d.dueDate || "9999"));

    return [
        h("div.d-flex.justify-content-end.mb-3", {}, addDebt(ctx)),
        h("div.row.row-cols-2.g-3.mb-3", {},
            stat(t("iOwe"), money(ctx, summary.i_owe)),
            stat(t("owedToMe"), money(ctx, summary.owed_to_me))),
        !items.length && card(null, empty()),
        items.map(({ d, s }) => {
            const payments = data.payments.filter(p => p.debtId === d.id).sort((a, b) => b.date.localeCompare(a.date));
            return card(null,
                h("div.d-flex.justify-content-between.gap-2.mb-2", {},
                    h("div", {}, h("strong", {}, d.person), " ", h("span.badge", { class: d.direction === "i_owe" ? "badge-solid" : "badge-line", "data-direction": d.direction }, t(d.direction === "i_owe" ? "iOwe" : "owedToMe")),
                        h("div.small.text-body-secondary", {}, [d.title, d.dueDate && dateText(d.dueDate)].filter(Boolean).join(" · "))),
                    h("div.d-flex.align-items-start.gap-2", {},
                    h("div.text-end", {}, h("div.small.text-body-secondary", {}, s.settled ? t("settled") : t("remaining")),
                        h("strong", {}, money(ctx, s.remaining)), h("div.small", {}, "/ ", money(ctx, d.amount))),
                    menu([
                        !s.settled && { label: t("payment"), icon: "+", onclick: () => paymentForm(ctx, d, s.remaining) },
                        editItem(() => debtForm(ctx, d)),
                        removeItem(ctx, "debts", d.id)
                    ]))),
                bar(s.paid / d.amount, d.person),
                payments.length > 0 && h("details.mt-2", {}, h("summary.small", {}, `${t("payments")} (${payments.length})`),
                    list(payments.map(p => row({ title: dateText(p.date), subtitle: p.note, end: money(ctx, p.amount), actions: menu([removeItem(ctx, "payments", p.id)]) })))));
        })
    ];
}
