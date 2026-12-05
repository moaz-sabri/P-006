import { h } from "../../foundation/ui/dom.js";
import { t } from "../../i18n.js";
import { card, helpCard, list, row, button } from "../components.js";
import { tip } from "../tip.js";
import { menu } from "../menu.js";
import { shopGroupForm, shopItemForm, shopEntryForm, buyForm, editItem, removeItem } from "../forms.js";

// View state survives re-renders.
const view = { query: "", open: new Set() };
const actions = (...children) => h("div.d-flex.gap-1.align-items-center.flex-shrink-0", {}, children);

export function shopping(ctx) {
    const { data, service } = ctx;
    const iconOf = groupId => data.shopGroups.find(g => g.id === groupId)?.icon ?? "🛒";
    const listed = new Map(data.shopList.map(e => [e.itemId, e]));

    const entryRow = entry => row({
        lead: iconOf(entry.groupId), title: entry.name, subtitle: entry.qty,
        actions: actions(
            button(t("buy"), () => buyForm(ctx, { entry }), "primary"),
            menu([editItem(() => shopEntryForm(ctx, entry)), removeItem(ctx, "shopList", entry.id)]))
    });

    const itemRow = item => {
        const entry = listed.get(item.id);
        return row({
            title: item.name,
            actions: actions(
                button(entry ? `✓ ${t("onList")}` : `+ ${t("toList")}`,
                    () => ctx.run(() => entry ? service.remove("shopList", entry.id) : service.addToList(item)),
                    entry ? "primary" : "outline-primary", { "aria-pressed": String(Boolean(entry)) }),
                button(t("buy"), () => buyForm(ctx, { entry, item })),
                menu([editItem(() => shopItemForm(ctx, item)), removeItem(ctx, "shopItems", item.id)]))
        });
    };

    const catalog = h("div");
    // Only the catalog re-renders while typing, so the search box keeps focus.
    const draw = () => {
        const q = view.query.trim().toLowerCase();
        const groups = data.shopGroups
            .map(group => ({ group, items: data.shopItems.filter(i => i.groupId === group.id && (!q || i.name.toLowerCase().includes(q))) }))
            .filter(({ items }) => !q || items.length);
        catalog.replaceChildren(...groups.map(({ group, items }) => h("details.doc", {
            open: Boolean(q) || view.open.has(group.id),
            ontoggle: e => { if (!view.query) view.open[e.target.open ? "add" : "delete"](group.id); }
        },
            h("summary", {}, h("span", { "aria-hidden": "true" }, group.icon), group.name, h("small.text-body-secondary", {}, String(items.length))),
            h("div.pb-3", {},
                list(items.map(itemRow)),
                actions(
                    button(`+ ${t("shopItem")}`, () => shopItemForm(ctx, { groupId: group.id }), "outline-primary"),
                    menu([editItem(() => shopGroupForm(ctx, group)), removeItem(ctx, "shopGroups", group.id)]))))));
        if (!groups.length) catalog.replaceChildren(list([]));
    };
    draw();

    return [
        card(`${t("toBuy")} (${data.shopList.length})`, list(data.shopList.map(entryRow))),
        helpCard(t("catalog"), tip("shopping"),
            h("input.form-control.mb-2", { type: "search", placeholder: t("search"), "aria-label": t("search"), value: view.query, oninput: e => { view.query = e.target.value; draw(); } }),
            catalog,
            h("div.mt-3", {}, button(`+ ${t("shopGroup")}`, () => shopGroupForm(ctx), "primary")))
    ];
}
