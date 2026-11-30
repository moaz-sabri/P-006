import { row, signedAmount, dateText, button } from "./components.js";
import { transactionForm, removeButton } from "./forms.js";
import { t } from "../i18n/index.js";

export function transactionRow(ctx, tx, withActions = false) {
    const category = ctx.data.categories.find(c => c.id === tx.categoryId);
    const member = ctx.data.members.find(m => m.id === tx.memberId);
    return row({
        color: category?.color ?? "#adb5bd", title: category ? `${category.icon ?? "🏷️"} ${tx.title}` : tx.title,
        subtitle: [dateText(tx.date), category?.name, member?.name].filter(Boolean).join(" · "),
        end: signedAmount(ctx, tx),
        actions: withActions && [button(t("edit"), () => transactionForm(ctx, tx)), removeButton(ctx, "transactions", tx.id)]
    });
}
