// A recurring item is a rule (start date + frequency), never pre-generated rows.
// An occurrence is settled when a transaction points at it, or it was skipped.
import { addDays, addMonths } from "./dates.js";

export const FREQUENCIES = ["weekly", "monthly", "quarterly", "yearly"];
const MONTHS = { monthly: 1, quarterly: 3, yearly: 12 };
// About 190 years of weekly dates: a broken or crafted rule can never freeze the app.
const MAX_OCCURRENCES = 10_000;

// Always computed from the start date, so a 31st never drifts to the 28th.
export function occurrence(rule, index) {
    return rule.frequency === "weekly"
        ? addDays(rule.startDate, 7 * index)
        : addMonths(rule.startDate, MONTHS[rule.frequency] * index);
}

// Latest date that was paid or skipped, "" if none.
export function lastSettled(rule, transactions) {
    let last = "";
    for (const date of rule.skipped ?? []) if (date > last) last = date;
    for (const t of transactions) if (t.recurringId === rule.id && t.occurrence > last) last = t.occurrence;
    return last;
}

// First unsettled occurrence after rule.since, or null past the end date.
export function nextDue(rule, transactions) {
    const settled = new Set(rule.skipped ?? []);
    for (const t of transactions) if (t.recurringId === rule.id) settled.add(t.occurrence);
    for (let i = 0; i < MAX_OCCURRENCES; i++) {
        const date = occurrence(rule, i);
        if (rule.endDate && date > rule.endDate) return null;
        if (!settled.has(date) && date > (rule.since ?? "")) return date;
    }
    return null;
}

export function monthlyEquivalent(rule) {
    if (rule.frequency === "weekly") return Math.round(rule.amount * 52 / 12);
    return Math.round(rule.amount / MONTHS[rule.frequency]);
}
