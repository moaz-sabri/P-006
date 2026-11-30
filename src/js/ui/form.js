// A modal form built from field descriptions, on the native <dialog>.
import { h } from "./dom.js";
import { t } from "../i18n/index.js";
import { ValidationError } from "../domain/schema.js";
import { parseAmount, toInput } from "../domain/money.js";
import { toast } from "./components.js";

// Radio buttons drawn as buttons ("choice") or icon tiles ("tiles").
function radios(f, value) {
    const tiles = f.kind === "tiles";
    const selected = value ?? f.options[0]?.[0];
    return h(tiles ? "div.tiles" : "div.choices", { id: `f-${f.name}`, role: "radiogroup", "aria-label": f.label },
        f.options.map(([v, label, extra = {}]) => h("label", { "data-type": extra.type },
            h("input.btn-check", { type: "radio", name: f.name, value: v, "data-checked": v === selected }),
            h(tiles ? "span.tile" : `span.btn.w-100.btn-outline-${extra.tone ?? "primary"}`, {},
                extra.icon && h("span.tile-icon", { "aria-hidden": "true" }, extra.icon), label))));
}

function control(f, value, currency) {
    const base = { name: f.name, id: `f-${f.name}`, required: f.required };
    if (f.kind === "choice" || f.kind === "tiles") return radios(f, value);
    if (f.kind === "select") {
        return h("select.form-select", { ...base, value: value ?? f.options[0]?.[0] },
            f.options.map(([v, label]) => h("option", { value: v }, label)));
    }
    if (f.kind === "check") return h("input.form-check-input", { ...base, type: "checkbox", checked: Boolean(value) });
    if (f.kind === "money") {
        return h("input.form-control", { ...base, type: "text", inputmode: "decimal", autocomplete: "off", value: value || value === 0 && f.allowZero ? toInput(value, currency) : "" });
    }
    return h("input.form-control", { ...base, type: f.kind ?? "text", value: value ?? "", maxlength: f.max, min: f.min });
}

function read(f, el, currency) {
    if (f.kind === "choice" || f.kind === "tiles") return el.querySelector("input:checked")?.value ?? "";
    if (f.kind === "check") return el.checked;
    if (f.kind === "number") return Number(el.value);
    if (f.kind === "money") {
        if (!el.value.trim() && !f.required) return 0;
        const minor = parseAmount(el.value, currency);
        if (minor === null) throw new ValidationError(f.name);
        return minor;
    }
    return el.value;
}

export function openForm({ title, fields, values = {}, currency, onSubmit }) {
    const controls = new Map(fields.map(f => [f, control(f, values[f.name], currency)]));
    const error = h("div.alert.alert-danger.d-none", { role: "alert" });
    const submit = h("button.btn.btn-primary", { type: "submit" }, t("save"));
    for (const el of controls.values()) {
        const checked = el.querySelector?.("[data-checked]");
        if (checked) checked.checked = true;
    }
    const wrap = f => {
        const el = controls.get(f);
        if (f.kind === "choice") return h("div.mb-3", {}, el);
        if (f.kind === "tiles") return h("div.mb-3", {}, h("div.form-label", {}, f.label), el);
        const label = h(f.kind === "check" ? "label.form-check-label" : "label.form-label", { for: `f-${f.name}` }, f.label);
        return h(f.kind === "check" ? "div.form-check.mb-3" : "div.mb-3", {}, f.kind === "check" ? [el, label] : [label, el]);
    };
    const extra = fields.filter(f => f.extra);
    const more = extra.length > 0 && h("details.mb-3", {}, h("summary", {}, t("more")), h("div.pt-3", {}, extra.map(wrap)));
    const form = h("form", { novalidate: true },
        h("h2.h5.mb-3", {}, title), error, fields.filter(f => !f.extra).map(wrap), more,
        h("div.d-flex.gap-2.justify-content-end", {},
            h("button.btn.btn-outline-secondary", { type: "button", onclick: () => dialog.close() }, t("cancel")), submit));

    // Options tagged with a type (categories) follow the chosen income/expense button.
    const filter = () => {
        const type = form.querySelector('input[name="type"]:checked')?.value;
        if (!type) return;
        for (const option of form.querySelectorAll("[data-type]")) {
            option.hidden = option.dataset.type !== type;
            const input = option.querySelector("input");
            if (option.hidden && input.checked) form.querySelector(`input[name="${input.name}"][value=""]`).checked = true;
        }
    };
    form.addEventListener("change", filter);
    filter();
    const dialog = h("dialog.app-dialog", { onclose: () => dialog.remove() }, form);

    form.addEventListener("submit", async event => {
        event.preventDefault();
        submit.disabled = true;
        try {
            const out = { ...values };
            for (const [f, el] of controls) out[f.name] = read(f, el, currency);
            await onSubmit(out);
            dialog.close();
            toast(t("saved"));
        } catch (e) {
            const field = fields.find(f => f.name === e.field);
            error.textContent = field ? `${t("invalid")}: ${field.label}` : t("failed");
            error.classList.remove("d-none");
            if (field?.extra) more.open = true;
            if (!field) console.error(e);
            submit.disabled = false;
        }
    });

    document.body.append(dialog);
    dialog.showModal();
    form.querySelector('input[inputmode="decimal"]')?.focus();
}
