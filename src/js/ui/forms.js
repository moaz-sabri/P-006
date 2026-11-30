// The app's forms. Each returns nothing; saving refreshes the current page.
import { openForm } from "./form.js";
import { button } from "./components.js";
import { t } from "../i18n/index.js";
import { today } from "../domain/dates.js";
import { FREQUENCIES } from "../domain/recurrence.js";

const ICONS = ["🏷️", "🏠", "🍽️", "🚗", "🧾", "💊", "🎓", "🛍️", "🎮", "📦", "💼", "💰", "📱", "💡", "✈️", "🎁", "👶", "🐾", "🏋️", "☕"];
const field = (name, extra = {}) => ({ name, label: t(name), ...extra });
const typeField = () => field("type", { kind: "choice", options: [["expense", t("expense"), { tone: "danger" }], ["income", t("income"), { tone: "success" }]] });
const amountField = () => field("amount", { kind: "money", required: true });
// Description is optional: it falls back to the category name, then the type.
const titleField = () => field("title", { label: `${t("title")} (${t("optional")})`, max: 120 });
const noteField = () => field("note", { max: 500, extra: true });
const dateField = (name, required = true) => field(name, { kind: "date", required, extra: true });
const groupFields = ctx => [
    field("categoryId", {
        label: t("category"), kind: "tiles", extra: true,
        options: [["", t("none"), { icon: "➖" }], ...ctx.data.categories.map(c => [c.id, c.name, { icon: c.icon ?? "🏷️", type: c.type }])]
    }),
    ...(ctx.data.members.length ? [field("memberId", {
        label: t("member"), kind: "tiles", extra: true,
        options: [["", t("none"), { icon: "➖" }], ...ctx.data.members.map(m => [m.id, m.name, { icon: "👤" }])]
    })] : [])
];
const withTitle = (ctx, out) => ({ ...out, title: out.title.trim() || ctx.data.categories.find(c => c.id === out.categoryId)?.name || t(out.type) });

function open(ctx, titleKey, fields, values, submit) {
    openForm({
        title: `${values.id ? t("edit") : t("add")} · ${t(titleKey)}`, fields, values, currency: ctx.data.settings.currency,
        onSubmit: async out => { await submit(out); await ctx.refresh(); }
    });
}

export const transactionForm = (ctx, values = {}) => open(ctx, "transactions",
    [typeField(), amountField(), titleField(), dateField("date"), ...groupFields(ctx), noteField()],
    { type: "expense", date: today(), categoryId: "", memberId: "", recurringId: "", occurrence: "", ...values },
    out => ctx.service.save("transactions", withTitle(ctx, out)));

export const recurringForm = (ctx, values = {}) => open(ctx, "recurring",
    [typeField(), amountField(), titleField(),
        field("frequency", { kind: "choice", options: FREQUENCIES.map(f => [f, t(f)]) }),
        dateField("startDate"), dateField("endDate", false), field("remindDays", { kind: "number", min: 0, extra: true }),
        ...groupFields(ctx), noteField(), field("active", { kind: "check", extra: true })],
    { type: "expense", frequency: "monthly", startDate: today(), remindDays: 3, active: true, skipped: [], categoryId: "", memberId: "", ...values },
    out => ctx.service.saveRecurring(withTitle(ctx, out)));

export const payRecurringForm = (ctx, rule) => open(ctx, "payment", [amountField(), dateField("date")],
    { date: today(), amount: rule.amount },
    out => ctx.service.payRecurring({ ...rule, amount: out.amount }, out.date));

export const debtForm = (ctx, values = {}) => open(ctx, "debts",
    [field("direction", { kind: "choice", options: [["i_owe", t("iOwe"), { tone: "danger" }], ["owed_to_me", t("owedToMe"), { tone: "success" }]] }),
        amountField(), field("person", { required: true, max: 80 }),
        field("title", { max: 120, extra: true }), dateField("date"), dateField("dueDate", false), noteField(), field("affectsCash", { kind: "check", extra: true })],
    { direction: "i_owe", date: today(), affectsCash: false, ...values },
    out => ctx.service.saveDebt(out));

export const paymentForm = (ctx, debt, remaining) => open(ctx, "payment",
    [amountField(), dateField("date"), noteField(), field("affectsCash", { kind: "check", extra: true })],
    { debtId: debt.id, amount: remaining, date: today(), affectsCash: true },
    out => ctx.service.payDebt(out));

export const categoryForm = (ctx, values = {}) => open(ctx, "categories",
    [typeField(), field("name", { required: true, max: 60 }),
        field("icon", { kind: "tiles", options: ICONS.map(i => [i, "", { icon: i }]) }), field("budget", { kind: "money" }), field("color", { kind: "color" })],
    { type: "expense", color: "#0d6efd", icon: ICONS[0], budget: 0, ...values },
    out => ctx.service.save("categories", out));

export const memberForm = (ctx, values = {}) => open(ctx, "members", [field("name", { required: true, max: 60 })], values,
    out => ctx.service.save("members", out));

export const removeButton = (ctx, store, id) => button(t("remove"), () =>
    confirm(t("confirmRemove")) && ctx.run(() => ctx.service.remove(store, id)), "outline-danger");
