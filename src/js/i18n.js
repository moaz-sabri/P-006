// Translations: src/i18n/<lang>.json, wired through the Foundation module.
import { createI18n } from "./foundation/i18n.js";
import ar from "../i18n/ar.json" with { type: "json" };
import en from "../i18n/en.json" with { type: "json" };

// The chosen language is stored with the app settings (IndexedDB), so no storageKey here.
export const i18n = createI18n({ messages: { ar, en }, defaultLang: "ar", fallback: "en" });
export const { t, setLang, getLang, dir, locale } = i18n;
