import { h } from "../../foundation/ui/dom.js";
import { t } from "../../i18n.js";
import { TOPICS, FAQ } from "../help-topics.js";
import { card } from "../components.js";

export function help() {
    const open = location.hash.split("/")[1];
    return [
        card(t("guide"), TOPICS.map(topic => h("details.doc", { id: `help-${topic.id}`, open: topic.id === (open ?? "start") },
            h("summary", {}, h("span.lead-tile", { "aria-hidden": "true" }, topic.icon), t(topic.title)),
            h("div.doc-body", {},
                h("p", {}, t(topic.tip)),
                topic.steps.length > 0 && h("ol", {}, topic.steps.map(step => h("li", {}, t(step)))))))),
        card(t("faq"), FAQ.map(([question, answer]) => h("details.doc", {},
            h("summary", {}, t(question)), h("div.doc-body", {}, h("p", {}, t(answer))))))
    ];
}
