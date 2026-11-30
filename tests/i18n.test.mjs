import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { STRINGS } from "../src/js/i18n/strings.js";
import { DEFAULT_CATEGORIES } from "../src/js/services/finance.js";

test("every key has Arabic and English", () => {
    for (const [key, pair] of Object.entries(STRINGS)) assert.ok(pair.length === 2 && pair.every(Boolean), key);
    for (const [id] of DEFAULT_CATEGORIES) assert.ok(STRINGS[`cat_${id}`], id);
});

test("every literal t() key and form field exists", async () => {
    for (const name of await readdir("src/js", { recursive: true })) {
        if (!name.endsWith(".js")) continue;
        const code = await readFile(`src/js/${name}`, "utf8");
        for (const [, key] of code.matchAll(/\bt\("([A-Za-z0-9_]+)"/g)) assert.ok(STRINGS[key], `${name}: ${key}`);
        for (const [, key] of code.matchAll(/\bfield\("([A-Za-z]+)"(?!, \{\s*label)/g)) assert.ok(STRINGS[key], `${name}: ${key}`);
    }
});
