import { h } from "../dom.js";
import { t, pick } from "../../i18n/index.js";
import { TOPICS, FAQ } from "../../i18n/help.js";
import { card } from "../components.js";

export function help() {
    const open = location.hash.split("/")[1];
    return [
        card(t("guide"), TOPICS.map(topic => h("details.doc", { id: `help-${topic.id}`, open: topic.id === (open ?? "start") },
            h("summary", {}, h("span.lead-tile", { "aria-hidden": "true" }, topic.icon), pick(topic.title)),
            h("div.doc-body", {},
                h("p", {}, pick(topic.tip)),
                topic.steps.length > 0 && h("ol", {}, topic.steps.map(step => h("li", {}, pick(step)))))))),
        card(t("faq"), FAQ.map(([question, answer]) => h("details.doc", {},
            h("summary", {}, pick(question)), h("div.doc-body", {}, h("p", {}, pick(answer))))))
    ];
}
