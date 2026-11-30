// Calendar dates are "YYYY-MM-DD" strings: no time zones, and they sort as text.
const pad = n => String(n).padStart(2, "0");
export const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const today = () => toISO(new Date());
export const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s ?? "") && toISO(fromISO(s)) === s;
export const monthOf = s => s.slice(0, 7);

export function addDays(date, n) {
    const d = fromISO(date);
    d.setDate(d.getDate() + n);
    return toISO(d);
}

// Clamps to the end of the month: 31 Jan + 1 month = 28/29 Feb.
export function addMonths(date, n) {
    const d = fromISO(date);
    const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
    return toISO(new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)));
}

export const shiftMonth = (month, n) => monthOf(addMonths(`${month}-01`, n));
export const daysBetween = (from, to) => Math.round((fromISO(to) - fromISO(from)) / 86_400_000);
