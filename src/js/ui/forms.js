// The app's forms. Each returns nothing; saving refreshes the current page.
import { openForm } from "./form.js";
import { h } from "../foundation/ui/dom.js";
import { t } from "../i18n.js";
import { today } from "../domain/dates.js";
import { FREQUENCIES } from "../domain/recurrence.js";

const ICONS = ["🏷️", "🏠", "🍽️", "🚗", "🧾", "💊", "🎓", "🛍️", "🎮", "📦", "💼", "💰", "📱", "💡", "✈️", "🎁", "👶", "🐾", "🏋️", "☕"];
const field = (name, extra = {}) => ({ name, label: t(name), ...extra });
const amountField = () => field("amount", { kind: "money", required: true });
// Description is optional: it falls back to the category name, then the type.
const titleField = () => field("title", { label: `${t("title")} (${t("optional")})`, max: 120, extra: true });
const noteField = () => field("note", { max: 500, extra: true });
const dateField = (name, required = true) => field(name, { kind: "date", required, extra: true });
// Category is a main field; member is an extra. "only" limits to one type.
const categoryField = (ctx, only) => field("categoryId", {
    label: t("category"), kind: "tiles",
    options: [["", t("none"), { icon: "➖" }], ...["expense", "income"].flatMap(type => !only || only === type
        ? ctx.data.categories.filter(c => c.type === type).map(c => [c.id, c.name, { icon: c.icon, type }]) : [])]
});
const memberFields = ctx => ctx.data.members.length ? [field("memberId", {
    label: t("member"), kind: "tiles", extra: true,
    options: [["", t("none"), { icon: "➖" }], ...ctx.data.members.map(m => [m.id, m.name, { icon: "👤" }])]
})] : [];

// The page button already chose the type; editing allows changing it under "more".
const TYPES = ["expense", "income"];
const DIRECTIONS = { i_owe: "iOwe", owed_to_me: "owedToMe" };
const typeChoice = () => field("type", { kind: "choice", options: [["expense", t("expense")], ["income", t("income")]] });
const extraWhenEditing = (values, f) => values.id ? [{ ...f, extra: true }] : [];

const withTitle = (ctx, out) => ({ ...out, title: out.title.trim() || ctx.data.categories.find(c => c.id === out.categoryId)?.name || t(out.type) });

function open(ctx, titleKey, fields, values, submit, kind) {
    openForm({
        title: [values.id ? t("edit") : t("add"), t(kind ?? titleKey)].join(" · "), fields, values, currency: ctx.data.settings.currency,
        onSubmit: async out => { await submit(out); await ctx.refresh(); }
    });
}

export function transactionForm(ctx, values = {}) {
    const type = values.type ?? TYPES[0];
    open(ctx, "transactions",
        [amountField(), categoryField(ctx, values.id ? null : type), titleField(), dateField("date"), ...extraWhenEditing(values, typeChoice()), ...memberFields(ctx), noteField()],
        { type, date: today(), categoryId: "", memberId: "", recurringId: "", occurrence: "", title: "", ...values },
        out => ctx.service.save("transactions", withTitle(ctx, out)), type);
}

export function recurringForm(ctx, values = {}) {
    const type = values.type ?? TYPES[0];
    open(ctx, "recurring",
        [amountField(), categoryField(ctx, values.id ? null : type),
            field("frequency", { kind: "choice", options: FREQUENCIES.map(f => [f, t(f)]) }),
            titleField(), dateField("startDate"), dateField("endDate", false), field("remindDays", { kind: "number", min: 0, extra: true, help: "reminders" }),
            ...extraWhenEditing(values, typeChoice()), ...memberFields(ctx), noteField(), field("active", { kind: "check", extra: true })],
        { type, frequency: "monthly", startDate: today(), remindDays: 3, active: true, skipped: [], categoryId: "", memberId: "", title: "", ...values },
        out => ctx.service.saveRecurring(withTitle(ctx, out)), type);
}

export const payRecurringForm = (ctx, rule) => open(ctx, "payment", [amountField(), dateField("date")],
    { date: today(), amount: rule.amount },
    out => ctx.service.payRecurring({ ...rule, amount: out.amount }, out.date));

export function debtForm(ctx, values = {}) {
    const direction = values.direction ?? "i_owe";
    const choice = field("direction", { kind: "choice", options: [["i_owe", t("iOwe")], ["owed_to_me", t("owedToMe")]] });
    open(ctx, "debts",
        [amountField(), field("person", { required: true, max: 80 }), field("title", { max: 120, extra: true }), dateField("date"),
            dateField("dueDate", false), ...extraWhenEditing(values, choice), noteField(), field("affectsCash", { kind: "check", extra: true, help: "cash" })],
        { direction, date: today(), affectsCash: false, ...values },
        out => ctx.service.saveDebt(out), DIRECTIONS[direction]);
}

export const paymentForm = (ctx, debt, remaining) => open(ctx, "payment",
    [amountField(), dateField("date"), noteField(), field("affectsCash", { kind: "check", extra: true, help: "cash" })],
    { debtId: debt.id, amount: remaining, date: today(), affectsCash: true },
    out => ctx.service.payDebt(out));

export const categoryForm = (ctx, values = {}) => open(ctx, "categories",
    [typeChoice(), field("name", { required: true, max: 60 }),
        field("icon", { kind: "tiles", options: ICONS.map(i => [i, "", { icon: i }]) }), field("budget", { kind: "money" })],
    { type: "expense", icon: ICONS[0], budget: 0, ...values },
    out => ctx.service.save("categories", out));

export const memberForm = (ctx, values = {}) => open(ctx, "members", [field("name", { required: true, max: 60 })], values,
    out => ctx.service.save("members", out));

export const shopGroupForm = (ctx, values = {}) => open(ctx, "shopGroup",
    [field("name", { required: true, max: 60 }),
        field("icon", { kind: "tiles", options: [...new Set([values.icon ?? "🛒", "🛒", "🧂", "🥬", "🍎", "🍗", "🫗", "🧴", "🌾", "🥚", "🥫", "🍞", "🍿", "📅"])].map(i => [i, "", { icon: i }]) }),
        { ...categoryField(ctx, "expense"), extra: true }],
    { icon: "🛒", categoryId: "", order: Date.now(), ...values },
    out => ctx.service.save("shopGroups", out));

export const shopItemForm = (ctx, values = {}) => open(ctx, "shopItem",
    [field("name", { required: true, max: 80 }),
        field("groupId", { label: t("shopGroup"), kind: "select", options: ctx.data.shopGroups.map(g => [g.id, `${g.icon} ${g.name}`]) })],
    { order: Date.now(), ...values },
    out => ctx.service.save("shopItems", out));

export const shopEntryForm = (ctx, entry) => open(ctx, "shopItem",
    [field("name", { required: true, max: 80 }), field("qty", { max: 30 })], entry,
    out => ctx.service.save("shopList", out));

// From the list (entry) or straight from the catalog (item).
export function buyForm(ctx, { entry, item }) {
    const source = entry ?? item;
    const wanted = ctx.data.shopGroups.find(g => g.id === source.groupId)?.categoryId;
    const categoryId = ctx.data.categories.some(c => c.id === wanted) ? wanted : "";
    openForm({
        title: `${t("buy")} · ${source.name}`, currency: ctx.data.settings.currency,
        fields: [field("amount", { label: `${t("amount")} (${t("optional")})`, kind: "money" }), categoryField(ctx, "expense"), dateField("date"), ...memberFields(ctx), noteField()],
        values: { date: today(), categoryId, memberId: "", note: "" },
        onSubmit: async out => {
            await ctx.service.buy({
                ...out, entryId: entry?.id, itemId: entry ? entry.itemId : item.id,
                title: [source.name, entry?.qty].filter(Boolean).join(" · ").slice(0, 120)
            });
            await ctx.refresh();
        }
    });
}

export const removeItem = (ctx, store, id) => ({
    label: t("remove"), icon: "✕",
    onclick: () => confirm(t("confirmRemove")) && ctx.run(() => ctx.service.remove(store, id))
});
export const editItem = onclick => ({ label: t("edit"), icon: "✎", onclick });

// Used wherever there was an "add" button: choosing the button chooses the type.
const pair = (open, key, choices) => h("div.d-flex.gap-2.add-buttons", {}, choices.map(([value, label], i) =>
    h(`button.btn.btn-${i ? "outline-" : ""}primary`, { type: "button", "data-add": value, onclick: () => open({ [key]: value }) }, `+ ${t(label)}`)));
const TYPE_BUTTONS = [["expense", "expense"], ["income", "income"]];

export const addTransaction = ctx => pair(v => transactionForm(ctx, v), "type", TYPE_BUTTONS);
export const addRecurring = ctx => pair(v => recurringForm(ctx, v), "type", TYPE_BUTTONS);
export const addDebt = ctx => pair(v => debtForm(ctx, v), "direction", [["i_owe", "iOwe"], ["owed_to_me", "owedToMe"]]);
