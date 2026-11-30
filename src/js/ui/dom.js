// h("div.card", { onclick }, child, ...). Text is always inserted as text, never HTML.
export function h(selector, props = {}, ...children) {
    const [tag, ...classes] = selector.split(".");
    const el = document.createElement(tag || "div");
    if (classes.length) el.className = classes.join(" ");
    for (const [key, value] of Object.entries(props)) {
        if (value === undefined || value === false || value === null) continue;
        if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
        else if (key === "class") el.className += ` ${value}`;
        else if (key === "value" || key === "checked") continue;
        else el.setAttribute(key, value === true ? "" : value);
    }
    el.append(...children.flat(Infinity).filter(c => c !== null && c !== undefined && c !== false && c !== ""));
    // Set after children so <select> can find its option.
    if (props.value !== undefined) el.value = props.value;
    if (props.checked !== undefined) el.checked = props.checked;
    return el;
}
