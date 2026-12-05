// The Foundation menu with this app's label.
import { menu as baseMenu } from "../foundation/ui/menu.js";
import { t } from "../i18n.js";

export const menu = (items, options = {}) => baseMenu(items, { label: t("actions"), ...options });
