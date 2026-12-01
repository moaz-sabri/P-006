// One schema per store. Every write and every import goes through clean(),
// so unknown fields and invalid values never reach storage.
import { isDate } from "./dates.js";
import { MAX_AMOUNT } from "./money.js";
import { FREQUENCIES } from "./recurrence.js";

export class ValidationError extends Error {
    constructor(field) { super(`invalid:${field}`); this.field = field; }
}

const text = (max, required = false) => v => {
    const s = String(v ?? "").trim();
    if (s.length > max || (required && !s)) return undefined;
    return s;
};
const amount = v => Number.isInteger(v) && v > 0 && v <= MAX_AMOUNT ? v : undefined;
const optionalAmount = v => v === 0 || v == null ? 0 : amount(v);
const date = v => isDate(v) ? v : undefined;
const optionalDate = v => v ? date(v) : "";
const oneOf = (...values) => v => values.includes(v) ? v : undefined;
const bool = v => Boolean(v);
const ref = text(64);
const required = text(64, true);

export const SCHEMAS = {
    transactions: {
        type: oneOf("income", "expense"), amount, date, title: text(120, true), categoryId: ref,
        memberId: ref, note: text(500), recurringId: ref, occurrence: optionalDate
    },
    recurring: {
        type: oneOf("income", "expense"), amount, title: text(120, true), categoryId: ref, memberId: ref,
        frequency: oneOf(...FREQUENCIES), startDate: date, endDate: optionalDate, since: optionalDate,
        remindDays: v => Number.isInteger(v) && v >= 0 && v <= 60 ? v : undefined,
        active: bool, skipped: v => Array.isArray(v) ? v.filter(isDate) : [], note: text(500)
    },
    debts: {
        direction: oneOf("i_owe", "owed_to_me"), person: text(80, true), title: text(120), amount, date,
        dueDate: optionalDate, affectsCash: bool, note: text(500)
    },
    payments: { debtId: required, amount, date, affectsCash: bool, note: text(500) },
    categories: {
        name: text(60, true), type: oneOf("income", "expense"), budget: optionalAmount,
        icon: v => String(v || "🏷️").slice(0, 8)
    },
    members: { name: text(60, true) },
    // Shopping: an editable catalog (groups → items) and the list to buy.
    shopGroups: { name: text(60, true), icon: v => String(v || "🛒").slice(0, 8), categoryId: ref, order: v => Number.isFinite(v) ? v : 0 },
    shopItems: { name: text(80, true), groupId: required, order: v => Number.isFinite(v) ? v : 0 },
    shopList: { name: text(80, true), itemId: ref, groupId: ref, qty: text(30), order: v => Number.isFinite(v) ? v : 0 }
};

export const STORES = Object.keys(SCHEMAS);

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("");

export function clean(store, input) {
    const out = { id: String(input.id || newId()).slice(0, 64) };
    for (const [field, check] of Object.entries(SCHEMAS[store])) {
        const value = check(input[field]);
        if (value === undefined) throw new ValidationError(field);
        out[field] = value;
    }
    return out;
}
