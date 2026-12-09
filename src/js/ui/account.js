// Settings card for the optional account. Hidden where the server offers no sign-in (e.g. static hosting).
import { h } from "../foundation/ui/dom.js";
import { t, locale } from "../i18n.js";
import { card, button, buttons } from "./components.js";

const p = text => h("p.small.text-body-secondary.mb-2", {}, text);
const when = ms => new Date(ms).toLocaleString(locale(), { dateStyle: "medium", timeStyle: "short" });

export function accountCard(ctx) {
    const a = ctx.account;
    if (!a.enabled && !a.offline) return null;
    if (!a.user) {
        return card(t("account"), p(t("account.hint")),
            a.offline ? p(t("account.offline")) : buttons(button(t("account.login"), ctx.sync.login, "primary")));
    }
    return card(t("account"),
        h("p.mb-1", {}, t("account.as", a.user.name)),
        p(t("account.plan", a.user.plan)),
        p(a.lastSync ? t("account.lastSync", when(a.lastSync)) : t("account.never")),
        a.pending > 0 && p(t("account.pending", a.pending)),
        a.offline && p(t("account.offline")),
        buttons(
            button(t("account.syncNow"), () => ctx.sync.now(), "outline-primary", { disabled: a.offline }),
            button(t("account.logout"), () => ctx.sync.logout())));
}
