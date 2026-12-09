// Business rules on top of storage. The UI never talks to the database directly.
import { clean, STORES, ValidationError } from "../domain/schema.js";
import { debtStatus } from "../domain/finance.js";
import { nextDue, lastSettled } from "../domain/recurrence.js";
import { shopSeedOps } from "./shop-defaults.js";

export const DEFAULT_SETTINGS = { id: "app", lang: "ar", theme: "auto", currency: "EUR", openingBalance: 0, notify: false, lastBackup: "", shopSeeded: false };

export const DEFAULT_CATEGORIES = [
    ["salary", "income", "💼"], ["other_income", "income", "💰"],
    ["home", "expense", "🏠"], ["food", "expense", "🍽️"], ["transport", "expense", "🚗"],
    ["bills", "expense", "🧾"], ["health", "expense", "💊"], ["education", "expense", "🎓"],
    ["shopping", "expense", "🛍️"], ["leisure", "expense", "🎮"], ["other", "expense", "📦"]
];

export function createFinanceService(db) {
    const save = async (store, input) => {
        const record = clean(store, input);
        await db.commit([{ store, put: record }]);
        return record;
    };

    return {
        async load() {
            const data = {};
            for (const store of STORES) data[store] = await db.all(store);
            // Built-in categories keep their listed order; the user's own follow.
            const rank = c => { const i = DEFAULT_CATEGORIES.findIndex(([id]) => id === c.id); return i < 0 ? DEFAULT_CATEGORIES.length : i; };
            data.categories.sort((a, b) => rank(a) - rank(b));
            const [settings] = await db.all("settings");
            data.settings = { ...DEFAULT_SETTINGS, ...settings };
            for (const store of ["shopGroups", "shopItems", "shopList"]) data[store].sort((a, b) => a.order - b.order);
            return data;
        },

        // The shopping catalog has its own flag, so existing users get it too.
        async seed(nameOf) {
            await this.seedCategories(nameOf);
            const [settings] = await db.all("settings");
            if (settings.shopSeeded) return;
            // Defaults ({seed: true}) never overwrite the account's copy when synced.
            await db.commit([...shopSeedOps().map(op => ({ ...op, seed: true })), { store: "settings", put: { ...settings, shopSeeded: true }, seed: true }]);
        },

        // Runs once: default categories named in the user's language.
        async seedCategories(nameOf) {
            if ((await db.all("settings")).length) return;
            await db.commit([
                { store: "settings", put: DEFAULT_SETTINGS, seed: true },
                ...DEFAULT_CATEGORIES.map(([id, type, icon]) =>
                    ({ store: "categories", put: clean("categories", { id, type, icon, name: nameOf(id), budget: 0 }), seed: true }))
            ]);
        },

        async saveSettings(patch) {
            const [current] = await db.all("settings");
            await db.commit([{ store: "settings", put: { ...DEFAULT_SETTINGS, ...current, ...patch, id: "app" } }]);
        },

        save,

        // Removing a record also repairs everything that pointed at it.
        async remove(store, id) {
            const ops = [{ store, remove: id }];
            const unlink = async (target, field, extra = {}) => {
                for (const r of await db.all(target)) {
                    if (r[field] === id) ops.push({ store: target, put: { ...r, [field]: "", ...extra } });
                }
            };
            if (store === "debts") {
                for (const p of await db.all("payments")) if (p.debtId === id) ops.push({ store: "payments", remove: p.id });
            }
            if (store === "shopGroups") {
                for (const i of await db.all("shopItems")) if (i.groupId === id) ops.push({ store: "shopItems", remove: i.id });
            }
            if (store === "categories") await unlink("shopGroups", "categoryId");
            if (store === "recurring") await unlink("transactions", "recurringId", { occurrence: "" });
            const field = { categories: "categoryId", members: "memberId" }[store];
            if (field) {
                await unlink("transactions", field);
                await unlink("recurring", field);
            }
            await db.commit(ops);
        },

        // Adding an item that is already on the list keeps a single entry.
        async addToList({ id, name, groupId }) {
            const entry = (await db.all("shopList")).find(e => e.itemId === id);
            return entry ?? save("shopList", { name, itemId: id, groupId, qty: "", order: Date.now() });
        },

        // Bought: the entry leaves the list; an amount (optional) records an expense. Atomic.
        async buy({ entryId, itemId, title, amount, date, categoryId, memberId, note }) {
            const ops = (await db.all("shopList"))
                .filter(e => e.id === entryId || (itemId && e.itemId === itemId))
                .map(e => ({ store: "shopList", remove: e.id }));
            if (amount) {
                const expense = { type: "expense", amount, date, title, categoryId, memberId, note, recurringId: "", occurrence: "" };
                ops.push({ store: "transactions", put: clean("transactions", expense) });
            }
            await db.commit(ops);
        },

        // A changed schedule starts after what was already settled, so a paid
        // history never comes back as overdue.
        async saveRecurring(input) {
            const old = (await db.all("recurring")).find(r => r.id === input.id);
            const moved = old && (old.startDate !== input.startDate || old.frequency !== input.frequency);
            const since = moved ? lastSettled(old, await db.all("transactions")) || old.since : input.since;
            return save("recurring", { ...input, since });
        },

        // Settles the next due occurrence with a real transaction.
        async payRecurring(rule, date) {
            const due = nextDue(rule, await db.all("transactions"));
            if (!due) throw new ValidationError("occurrence");
            const { type, amount, title, categoryId, memberId } = rule;
            return save("transactions", { type, amount, title, categoryId, memberId, date, recurringId: rule.id, occurrence: due });
        },

        async skipRecurring(rule) {
            const due = nextDue(rule, await db.all("transactions"));
            if (due) await save("recurring", { ...rule, skipped: [...rule.skipped, due] });
        },

        async saveDebt(input) {
            const paid = debtStatus(input, input.id ? await db.all("payments") : []).paid;
            if (input.amount < paid) throw new ValidationError("amount");
            return save("debts", input);
        },

        // A payment can never exceed what is still owed.
        async payDebt(input) {
            const debt = (await db.all("debts")).find(d => d.id === input.debtId);
            if (!debt) throw new ValidationError("debtId");
            const others = (await db.all("payments")).filter(p => p.id !== input.id);
            if (input.amount > debtStatus(debt, others).remaining) throw new ValidationError("amount");
            return save("payments", input);
        }
    };
}
