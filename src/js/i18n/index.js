import { STRINGS } from "./strings.js";

let lang = "ar";
export const setLang = value => { lang = value === "en" ? "en" : "ar"; };
export const locale = () => lang === "ar" ? "ar-u-nu-latn" : "en-GB";
export const dir = () => lang === "ar" ? "rtl" : "ltr";
export const getLang = () => lang;
export const pick = pair => pair[lang === "ar" ? 0 : 1];
export const t = (key, n) => (STRINGS[key]?.[lang === "ar" ? 0 : 1] ?? key).replace("{n}", n);
