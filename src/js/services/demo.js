// Random sample data for trying the app. Added next to existing records.
import { clean } from "../domain/schema.js";
import { addDays, addMonths, today } from "../domain/dates.js";

const TITLES = {
    food: ["سوبرماركت", "مخبز", "مطعم", "خضار وفواكه"], transport: ["وقود", "تذكرة قطار", "موقف سيارة"],
    shopping: ["ملابس", "أدوات منزلية", "هدية"], leisure: ["سينما", "مقهى", "رحلة"],
    health: ["صيدلية", "طبيب أسنان"], education: ["كتب", "دورة"]
};

// decimals: minor-unit digits of the currency in use.
export function demoOps(decimals, random = Math.random, now = today()) {
    const ops = [];
    const money = (min, max) => Math.round((min + random() * (max - min)) * 10 ** decimals);
    const pick = list => list[Math.floor(random() * list.length)];
    const add = (store, record) => {
        const saved = clean(store, record);
        ops.push({ store, put: saved });
        return saved;
    };
    const members = ["سارة", "عمر"].map((name, i) => add("members", { id: `demo-member-${i}`, name }));
    const base = { memberId: "", note: "", recurringId: "", occurrence: "" };

    for (let month = 5; month >= 0; month--) {
        for (let i = 0; i < 14; i++) {
            const categoryId = pick(Object.keys(TITLES));
            const date = addDays(addMonths(now, -month), -Math.floor(random() * 28));
            add("transactions", { ...base, type: "expense", categoryId, title: pick(TITLES[categoryId]), amount: money(5, 90), date, memberId: pick(["", ...members.map(m => m.id)]) });
        }
    }

    const rules = [
        ["income", "الراتب", "salary", 2800, -5, 10], ["expense", "الإيجار", "home", 850, -5, 3],
        ["expense", "الإنترنت", "bills", 30, -3, 2], ["expense", "الكهرباء", "bills", 65, -2, -2]
    ];
    rules.forEach(([type, title, categoryId, value, monthsBack, dayOffset], i) => {
        const startDate = addDays(addMonths(now, monthsBack), dayOffset);
        const rule = add("recurring", { id: `demo-rule-${crypto.getRandomValues(new Uint32Array(1))[0]}-${i}`, type, title, categoryId, memberId: "", amount: money(value, value), frequency: "monthly", startDate, endDate: "", remindDays: 5, active: true, skipped: [], note: "" });
        for (let n = 0; addMonths(startDate, n) < now; n++) {
            const date = addMonths(startDate, n);
            add("transactions", { ...base, type, title, categoryId, amount: rule.amount, date, recurringId: rule.id, occurrence: date });
        }
    });

    [["i_owe", "أحمد", 600, 4], ["owed_to_me", "خالد", 250, 20], ["i_owe", "البنك", 1500, 60]].forEach(([direction, person, value, due]) => {
        const debt = add("debts", { direction, person, title: "", amount: money(value, value), date: addMonths(now, -2), dueDate: addDays(now, due), affectsCash: false, note: "" });
        add("payments", { debtId: debt.id, amount: Math.round(debt.amount / 4), date: addMonths(now, -1), affectsCash: true, note: "" });
    });
    return ops;
}
