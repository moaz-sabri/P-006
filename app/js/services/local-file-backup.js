import { metaRepo } from "../data/meta.repo.js";
import { withTx } from "../data/db.js";
import { backupService } from "./backup-service.js";

const DIRECTORY_KEY = "localBackupDirectoryHandle";
const INTRO_KEY = "localBackupIntroSeen";
const FILE_NAME = "pocket-data.json";
let saveTimer = null;

const read = key => withTx(["meta"], "readonly", r => metaRepo(r.meta).get(key)).then(row => row?.value ?? null);
const write = (key, value) => withTx(["meta"], "readwrite", r => metaRepo(r.meta).set(key, value));

async function writableDirectory({ request = false } = {}) {
    const directory = await read(DIRECTORY_KEY);
    if (!directory) return null;
    if (directory.queryPermission) {
        let permission = await directory.queryPermission({ mode: "readwrite" });
        if (permission !== "granted" && request && directory.requestPermission) {
            permission = await directory.requestPermission({ mode: "readwrite" });
        }
        if (permission !== "granted") return null;
    }
    return directory;
}

export const localFileBackup = {
    supported: () => typeof window !== "undefined" && typeof window.showDirectoryPicker === "function",
    async introSeen() { return (await read(INTRO_KEY)) === true; },
    async markIntroSeen() { return write(INTRO_KEY, true); },
    async configured() { return Boolean(await writableDirectory()); },
    async chooseDirectory() {
        if (!this.supported()) return { ok: false, code: "unsupported" };
        const directory = await window.showDirectoryPicker({ mode: "readwrite" });
        await write(DIRECTORY_KEY, directory);
        const saved = await this.saveNow({ requestPermission: true });
        if (!saved.ok) return saved;
        return { ok: true };
    },
    async saveNow({ requestPermission = false } = {}) {
        const directory = await writableDirectory({ request: requestPermission });
        if (!directory) return { ok: false, code: "permission_required" };
        const result = await backupService.exportAll();
        const file = await directory.getFileHandle(FILE_NAME, { create: true });
        const output = await file.createWritable();
        await output.write(result.blob);
        await output.close();
        return { ok: true };
    },
    scheduleSave(onError = null) {
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(async () => {
            try {
                // Automatic writes must never prompt or spam the user. A mobile
                // browser can revoke a directory permission between writes; the
                // next explicit folder action will request it again.
                if (!(await read(DIRECTORY_KEY))) return;
                const result = await this.saveNow();
                if (!result.ok) onError?.(result);
            } catch (error) {
                onError?.({ ok: false, code: error?.code || "unexpected" });
            }
        }, 500);
    },
    async restoreFromDirectory() {
        if (!this.supported()) return { ok: false, code: "unsupported" };
        const directory = await window.showDirectoryPicker({ mode: "readwrite" });
        const file = await directory.getFileHandle(FILE_NAME);
        const parsed = await backupService.parse(await (await file.getFile()).text());
        await backupService.importAll(parsed.data);
        await write(DIRECTORY_KEY, directory);
        await this.markIntroSeen();
        return { ok: true };
    },
    async restoreFromSavedDirectory() {
        const directory = await writableDirectory({ request: true });
        if (!directory) return { ok: false, code: "permission_required" };
        const file = await directory.getFileHandle(FILE_NAME);
        const parsed = await backupService.parse(await (await file.getFile()).text());
        await backupService.importAll(parsed.data);
        return { ok: true };
    }
};
