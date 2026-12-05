import { h } from "../foundation/ui/dom.js";
import * as base from "../foundation/ui/components.js";
import { t, locale } from "../i18n.js";
import { formatMoney } from "../domain/money.js";
import { fromISO } from "../domain/dates.js";

export const money = (ctx, minor, opts) => h("bdi.amount", { dir: "ltr" }, formatMoney(minor, ctx.data.settings.currency, "en", opts));
export const signedAmount = (ctx, t_) => h("span", { class: t_.type === "income" ? "is-in" : "is-out" },
    money(ctx, t_.type === "income" ? t_.amount : -t_.amount, { signed: true }));
export const dateText = (s, opts = { day: "numeric", month: "short", year: "numeric" }) => fromISO(s).toLocaleDateString(locale(), opts);

// Shared building blocks come from Foundation; only what needs this app's texts or money is defined here.
export * from "../foundation/ui/components.js";
export const helpCard = (title, help, ...body) => base.card([title, " ", help], ...body);
export const empty = () => base.empty(t("empty"));
export const list = rows => base.list(rows, t("empty"));
export const stat = (label, value, tone = "") => h("div.col", {},
    h("div.card.h-100", {}, h("div.card-body", {}, h("div.small.text-body-secondary", {}, label), h("div.stat", { class: tone }, value))));
export const bar = (ratio, label, over = false) => {
    const el = base.bar(Math.min(ratio, 1), label);
    el.firstChild.classList.toggle("is-over", over);
    return el;
};
export const toast = (message, error = false) => base.toast(error ? message : `✓ ${message}`, { error });
