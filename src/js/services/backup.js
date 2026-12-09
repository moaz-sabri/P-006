// Backup = plain JSON. Import validates everything first, then replaces atomically.
import { clean, STORES } from "../domain/schema.js";
import { isDate } from "../domain/dates.js";
import { MAX_AMOUNT } from "../domain/money.js";
import { DEFAULT_SETTINGS } from "./finance.js";

// Imported settings are kept only when the value itself is valid, not just its type.
const VALID = {
    lang: v => ["ar", "en"].includes(v),
    theme: v => ["auto", "light", "dark"].includes(v),
    currency: v => /^[A-Z]{3}$/.test(v),
    openingBalance: v => Number.isSafeInteger(v) && Math.abs(v) <= MAX_AMOUNT,
    lastBackup: v => v === "" || isDate(v)
};

/** Settings from a backup or from the account: only valid values, the rest from the defaults. */
export function cleanSettings(s = {}) {
    const settings = { ...DEFAULT_SETTINGS };
    for (const key of Object.keys(settings)) {
        if (typeof s[key] === typeof settings[key] && (!VALID[key] || VALID[key](s[key]))) settings[key] = s[key];
    }
    return { ...settings, id: "app" };
}

export const exportJSON = data => JSON.stringify(
    { app: "pocket", version: 1, exportedAt: new Date().toISOString(), ...data }, null, 2);

export async function importJSON(db, text) {
    const file = JSON.parse(text);
    if (file?.app !== "pocket" || file.version !== 1) throw new Error("invalid backup");
    const ops = [];
    for (const store of [...STORES, "settings"]) ops.push({ store, clear: true });
    for (const store of STORES) {
        // Backups made before the shopping basket have no shopping stores.
        const records = file[store] ?? (store.startsWith("shop") ? [] : undefined);
        if (!Array.isArray(records)) throw new Error("invalid backup");
        for (const r of records) ops.push({ store, put: clean(store, r) });
    }
    ops.push({ store: "settings", put: cleanSettings(file.settings) });
    await db.commit(ops);
}

// Cells starting with = + - @ (also after spaces, or full-width) are neutralised so a spreadsheet never runs them.
function cell(value) {
    const s = String(value ?? "");
    return `"${(/^(\s*[=+\-@\uFF1D\uFF0B\uFF0D\uFF20]|[\t\r\n])/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
}

export function exportCSV({ transactions, categories, members }, toAmount) {
    const name = (list, id) => list.find(x => x.id === id)?.name ?? "";
    const rows = [...transactions].sort((a, b) => a.date.localeCompare(b.date)).map(t =>
        [t.date, t.type, t.title, name(categories, t.categoryId), name(members, t.memberId), toAmount(t.amount), t.note]);
    return "﻿" + [["date", "type", "title", "category", "member", "amount", "note"], ...rows]
        .map(r => r.map(cell).join(",")).join("\r\n");
}
