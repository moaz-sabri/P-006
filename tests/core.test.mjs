import test from "node:test";
import assert from "node:assert/strict";
import { parseAmount } from "../src/js/domain/money.js";
import { addMonths } from "../src/js/domain/dates.js";
import { nextDue, occurrence } from "../src/js/domain/recurrence.js";
import { balance, debtStatus, reminders, totals } from "../src/js/domain/finance.js";
import { openMemory } from "../src/js/repositories/memory.js";
import { createFinanceService } from "../src/js/services/finance.js";
import { demoOps } from "../src/js/services/demo.js";
import { exportJSON, importJSON, exportCSV } from "../src/js/services/backup.js";

const rule = { type: "expense", amount: 1000, title: "Net", categoryId: "", memberId: "", frequency: "monthly", startDate: "2026-01-31", endDate: "", remindDays: 3, active: true, skipped: [], note: "" };
const debt = { direction: "i_owe", person: "Sam", title: "", amount: 5000, date: "2026-01-01", dueDate: "", affectsCash: true, note: "" };
const setup = async () => { const db = openMemory(); const s = createFinanceService(db); await s.seed(x => x); return { db, s }; };

test("amounts parse into minor units, including Arabic digits", () => {
    assert.equal(parseAmount("12,5", "EUR"), 1250);
    assert.equal(parseAmount("١٢٫٥٠", "EUR"), 1250);
    assert.equal(parseAmount("1.234", "KWD"), 1234);
    assert.equal(parseAmount("-3", "EUR"), -300);
    assert.equal(parseAmount("1.234", "EUR"), null);
    assert.equal(parseAmount("abc", "EUR"), null);
});

test("month-end dates clamp without drifting", () => {
    assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
    assert.equal(occurrence(rule, 2), "2026-03-31");
});

test("paying and skipping move the next due date; deleting the payment restores it", async () => {
    const { s } = await setup();
    const saved = await s.save("recurring", rule);
    const paid = await s.payRecurring(saved, "2026-02-01");
    assert.equal(paid.occurrence, "2026-01-31");
    let data = await s.load();
    assert.equal(nextDue(data.recurring[0], data.transactions), "2026-02-28");
    await s.skipRecurring(data.recurring[0]);
    data = await s.load();
    assert.equal(nextDue(data.recurring[0], data.transactions), "2026-03-31");
    await s.remove("transactions", paid.id);
    data = await s.load();
    assert.equal(nextDue(data.recurring[0], data.transactions), "2026-01-31");
});

test("debts move cash without counting as income or expense", async () => {
    const { s } = await setup();
    const d = await s.saveDebt(debt);
    await s.payDebt({ debtId: d.id, amount: 2000, date: "2026-01-05", affectsCash: true, note: "" });
    const data = await s.load();
    assert.equal(balance(data, 100), 3100);
    assert.equal(totals(data.transactions).income, 0);
    assert.equal(debtStatus(data.debts[0], data.payments).remaining, 3000);
});

test("overpayment is refused and deleting a debt removes its payments", async () => {
    const { s } = await setup();
    const d = await s.saveDebt(debt);
    await assert.rejects(s.payDebt({ debtId: d.id, amount: 5001, date: "2026-01-05" }));
    await s.payDebt({ debtId: d.id, amount: 100, date: "2026-01-05" });
    await assert.rejects(s.saveDebt({ ...d, amount: 50 }));
    await s.remove("debts", d.id);
    assert.equal((await s.load()).payments.length, 0);
});

test("reminders include overdue and near items only", () => {
    const data = { recurring: [{ ...rule, id: "r", startDate: "2026-05-10" }], transactions: [], debts: [], payments: [] };
    assert.equal(reminders(data, "2026-05-01").length, 0);
    assert.equal(reminders(data, "2026-05-08")[0].days, 2);
    assert.equal(reminders(data, "2026-05-12")[0].days, -2);
});

test("backup round-trips and an invalid file changes nothing", async () => {
    const { db, s } = await setup();
    await s.saveDebt(debt);
    const file = exportJSON(await s.load());
    await s.remove("debts", (await s.load()).debts[0].id);
    await importJSON(db, file);
    assert.equal((await s.load()).debts.length, 1);
    const broken = JSON.parse(file);
    broken.debts[0].amount = -1;
    await assert.rejects(importJSON(db, JSON.stringify(broken)));
    assert.equal((await s.load()).debts[0].amount, 5000);
});

test("CSV neutralises spreadsheet formulas", () => {
    const csv = exportCSV({ transactions: [{ date: "2026-01-01", type: "expense", title: "=1+1", amount: 1 }], categories: [], members: [] }, String);
    assert.match(csv, /"'=1\+1"/);
});

test("editing a rule's schedule does not revive paid occurrences", async () => {
    const { s } = await setup();
    const saved = await s.saveRecurring(rule);
    await s.payRecurring(saved, "2026-02-01");
    await s.saveRecurring({ ...saved, startDate: "2026-01-15" });
    const data = await s.load();
    assert.equal(nextDue(data.recurring[0], data.transactions), "2026-02-15");
});

test("buying records an expense only when there is an amount, and clears the list", async () => {
    const { s } = await setup();
    const [milk, bread] = (await s.load()).shopItems;
    const entry = await s.addToList(milk);
    await s.addToList(milk);
    await s.addToList(bread);
    assert.equal((await s.load()).shopList.length, 2);
    await s.buy({ entryId: entry.id, itemId: milk.id, title: "a", amount: 250, date: "2026-01-02", categoryId: "food", memberId: "", note: "" });
    await s.buy({ itemId: bread.id, title: "b", amount: 0 });
    const data = await s.load();
    assert.equal(data.shopList.length, 0);
    assert.deepEqual(data.transactions.map(x => x.amount), [250]);
});

test("the catalog is seeded once and an older backup still restores", async () => {
    const { db, s } = await setup();
    const group = (await s.load()).shopGroups[0];
    await s.remove("shopGroups", group.id);
    await s.seed(x => x);
    let data = await s.load();
    assert.ok(!data.shopGroups.some(g => g.id === group.id));
    assert.ok(!data.shopItems.some(i => i.groupId === group.id));
    const old = JSON.parse(exportJSON(data));
    delete old.shopGroups; delete old.shopItems; delete old.shopList; delete old.settings.shopSeeded;
    await importJSON(db, JSON.stringify(old));
    await s.seed(x => x);
    data = await s.load();
    assert.ok(data.shopGroups.some(g => g.id === group.id));
});

test("demo data is valid and can be loaded", async () => {
    const { db, s } = await setup();
    await db.commit(demoOps(2));
    const data = await s.load();
    assert.ok(data.transactions.length > 80);
    assert.equal(data.debts.length, 3);
});

test("crafted backups and rules stay harmless", async () => {
    const { db, s } = await setup();
    assert.equal(nextDue({ ...rule, frequency: "weekly", since: "9999-12-31" }, []), null);
    const file = JSON.parse(exportJSON(await s.load()));
    file.settings = { lang: "constructor", theme: "x", currency: "usd", openingBalance: 1.5, lastBackup: "soon" };
    await importJSON(db, JSON.stringify(file));
    const { settings } = await s.load();
    assert.deepEqual([settings.lang, settings.theme, settings.currency, settings.openingBalance, settings.lastBackup], ["ar", "auto", "EUR", 0, ""]);
    const csv = exportCSV({ transactions: [{ date: "2026-01-01", type: "expense", title: " =1+1", amount: 1, note: "" }], categories: [], members: [] }, x => x);
    assert.ok(csv.includes(`"' =1+1"`));
});
