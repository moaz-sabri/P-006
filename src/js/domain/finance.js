// Pure calculations. Balances and "remaining" are always derived, never stored.
import { monthOf, shiftMonth, daysBetween } from "./dates.js";
import { nextDue } from "./recurrence.js";

const sum = (list, pick = x => x.amount) => list.reduce((total, x) => total + pick(x), 0);

export function debtStatus(debt, payments) {
    const paid = sum(payments.filter(p => p.debtId === debt.id));
    return { paid, remaining: Math.max(0, debt.amount - paid), settled: paid >= debt.amount };
}

export function totals(transactions) {
    const income = sum(transactions.filter(t => t.type === "income"));
    const expense = sum(transactions.filter(t => t.type === "expense"));
    return { income, expense, net: income - expense };
}

// Cash on hand. Debt movements change cash but are neither income nor spending.
// "i_owe": borrowing adds cash, repaying removes it. "owed_to_me": the reverse.
export function balance({ transactions, debts, payments }, openingBalance = 0) {
    const sign = new Map(debts.map(d => [d.id, d.direction === "i_owe" ? 1 : -1]));
    return openingBalance
        + totals(transactions).net
        + sum(debts.filter(d => d.affectsCash), d => sign.get(d.id) * d.amount)
        - sum(payments.filter(p => p.affectsCash), p => (sign.get(p.debtId) ?? 0) * p.amount);
}

export function debtSummary(debts, payments) {
    const out = { i_owe: 0, owed_to_me: 0 };
    for (const d of debts) out[d.direction] += debtStatus(d, payments).remaining;
    return out;
}

export const inMonth = (transactions, month) => transactions.filter(t => monthOf(t.date) === month);

// Expense totals grouped by any field ("categoryId", "memberId"), biggest first.
export function spendingBy(transactions, field) {
    const map = new Map();
    for (const t of transactions) {
        if (t.type !== "expense") continue;
        map.set(t[field] ?? "", (map.get(t[field] ?? "") ?? 0) + t.amount);
    }
    return [...map].map(([id, amount]) => ({ id, amount })).sort((a, b) => b.amount - a.amount);
}

export function monthlySeries(transactions, endMonth, count = 6) {
    return Array.from({ length: count }, (_, i) => {
        const month = shiftMonth(endMonth, i - count + 1);
        return { month, ...totals(inMonth(transactions, month)) };
    });
}

export function budgetStatus(categories, transactions) {
    const spent = new Map(spendingBy(transactions, "categoryId").map(x => [x.id, x.amount]));
    return categories.filter(c => c.budget > 0)
        .map(c => ({ category: c, spent: spent.get(c.id) ?? 0, ratio: (spent.get(c.id) ?? 0) / c.budget }))
        .sort((a, b) => b.ratio - a.ratio);
}

// Everything that needs attention: overdue, or due within the item's reminder window.
export function reminders({ recurring, transactions, debts, payments }, today, debtWindow = 7) {
    const items = [];
    for (const rule of recurring) {
        if (!rule.active) continue;
        const date = nextDue(rule, transactions);
        if (date && daysBetween(today, date) <= rule.remindDays) {
            items.push({ kind: "recurring", item: rule, date, amount: rule.amount, days: daysBetween(today, date) });
        }
    }
    for (const debt of debts) {
        const { remaining } = debtStatus(debt, payments);
        if (debt.dueDate && remaining > 0 && daysBetween(today, debt.dueDate) <= debtWindow) {
            items.push({ kind: "debt", item: debt, date: debt.dueDate, amount: remaining, days: daysBetween(today, debt.dueDate) });
        }
    }
    return items.sort((a, b) => a.date.localeCompare(b.date));
}
