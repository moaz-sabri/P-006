import { row, signedAmount, dateText } from "./components.js";
import { transactionForm, editItem, removeItem } from "./forms.js";
import { menu } from "./menu.js";

export function transactionRow(ctx, tx, withActions = false) {
    const category = ctx.data.categories.find(c => c.id === tx.categoryId);
    const member = ctx.data.members.find(m => m.id === tx.memberId);
    return row({
        lead: category?.icon ?? (tx.type === "income" ? "↓" : "↑"), title: tx.title,
        subtitle: [dateText(tx.date), category?.name, member?.name].filter(Boolean).join(" · "),
        end: signedAmount(ctx, tx),
        actions: withActions && menu([editItem(() => transactionForm(ctx, tx)), removeItem(ctx, "transactions", tx.id)])
    });
}
