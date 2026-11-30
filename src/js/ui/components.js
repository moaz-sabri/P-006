import { h } from "./dom.js";
import { t, locale } from "../i18n/index.js";
import { formatMoney } from "../domain/money.js";
import { fromISO } from "../domain/dates.js";

export const money = (ctx, minor, opts) => h("bdi.amount", { dir: "ltr" }, formatMoney(minor, ctx.data.settings.currency, "en", opts));
export const signedAmount = (ctx, t_) => h("span", { class: t_.type === "income" ? "text-success" : "text-danger" },
    money(ctx, t_.type === "income" ? t_.amount : -t_.amount, { signed: true }));
export const dateText = (s, opts = { day: "numeric", month: "short", year: "numeric" }) => fromISO(s).toLocaleDateString(locale(), opts);

export const card = (title, ...body) => h("section.card.mb-3", {},
    h("div.card-body", {}, title && h("h2.h6.text-body-secondary.mb-3", {}, title), ...body));

export const empty = () => h("p.text-body-secondary.text-center.my-3", {}, t("empty"));
export const list = (rows) => rows.length ? h("ul.list-group.list-group-flush", {}, rows) : empty();

export const row = ({ color, title, subtitle, end, actions }) => h("li.list-group-item.d-flex.align-items-center.gap-3.px-0", {},
    color && h("span.dot", { style: `background:${color}` }),
    h("div.flex-grow-1.min-w-0", {}, h("div.text-truncate", {}, title), subtitle && h("small.text-body-secondary", {}, subtitle)),
    end && h("div.text-end.fw-semibold", {}, end),
    actions && h("div.d-flex.flex-wrap.gap-1.justify-content-end", {}, actions));

export const button = (label, onclick, variant = "outline-secondary", extra = {}) =>
    h(`button.btn.btn-sm.btn-${variant}`, { type: "button", onclick, ...extra }, label);

export const stat = (label, value, tone = "") => h("div.col", {},
    h("div.card.h-100", {}, h("div.card-body", {}, h("div.small.text-body-secondary", {}, label), h("div.stat", { class: tone }, value))));

export const bar = (ratio, color, label) => h("div.progress", { role: "progressbar", "aria-label": label, "aria-valuenow": Math.round(ratio * 100), "aria-valuemin": 0, "aria-valuemax": 100 },
    h("div.progress-bar", { style: `width:${Math.min(100, ratio * 100)}%;background:${color}` }));

export function toast(message, error = false) {
    const el = h("div.app-toast.alert.shadow", { role: "status", class: error ? "alert-danger" : "alert-success" }, message);
    document.body.append(el);
    setTimeout(() => el.remove(), 3000);
}
