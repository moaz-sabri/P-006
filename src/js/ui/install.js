// The browser offers installation through an event; keep it for our own button.
let prompt = null;

export function watchInstall(onChange) {
    addEventListener("beforeinstallprompt", e => { e.preventDefault(); prompt = e; onChange(); });
    addEventListener("appinstalled", () => { prompt = null; onChange(); });
}
export const canInstall = () => prompt !== null;
export async function install() {
    const event = prompt;
    prompt = null;
    await event?.prompt();
}
