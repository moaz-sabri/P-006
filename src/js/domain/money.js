// Money is always an integer number of minor units. No floats are ever stored.
export const CURRENCIES = ["EUR", "USD", "GBP", "CHF", "SAR", "AED", "EGP", "MAD", "DZD", "TND", "JOD", "KWD", "QAR", "IQD", "LYD", "SYP", "TRY"];
export const MAX_AMOUNT = 999_999_999_999;

export function decimalsOf(currency) {
    return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits;
}

// Accepts "12.5", "12,50" and Arabic digits. Returns null when invalid.
export function parseAmount(input, currency) {
    const raw = String(input ?? "")
        .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660)
        .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6f0)
        .replace(/[٫,]/g, ".")
        .trim();
    const decimals = decimalsOf(currency);
    const match = /^(-)?(\d+)(?:\.(\d*))?$/.exec(raw);
    if (!match || (match[3] ?? "").length > decimals) return null;
    const minor = Number(match[2] + (match[3] ?? "").padEnd(decimals, "0"));
    if (minor > MAX_AMOUNT) return null;
    return match[1] ? -minor : minor;
}

export const toInput = (minor, currency) => (minor / 10 ** decimalsOf(currency)).toFixed(decimalsOf(currency));

export function formatMoney(minor, currency, locale = "en", { signed = false } = {}) {
    return new Intl.NumberFormat(locale, {
        style: "currency", currency, numberingSystem: "latn",
        signDisplay: signed ? "exceptZero" : "auto"
    }).format(minor / 10 ** decimalsOf(currency));
}
