// Builds src/ into dist/: a folder of static files that any web server can host.
import { build } from "esbuild";
import * as sass from "sass";
import rtlcss from "rtlcss";
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist");
await build({ entryPoints: ["src/js/main.js"], outfile: "dist/app.js", bundle: true, format: "esm", target: "es2022", minify: true });

const { css } = sass.compile("src/sass/app.scss", {
    loadPaths: ["node_modules"], style: "compressed", quietDeps: true, silenceDeprecations: ["import"]
});
await writeFile("dist/app.css", css);
await writeFile("dist/app.rtl.css", rtlcss.process(css));
for (const f of ["index.html", "manifest.webmanifest"]) await cp(`src/${f}`, `dist/${f}`);
await cp("src/icons", "dist/icons", { recursive: true });

const files = (await readdir("dist", { recursive: true, withFileTypes: true }))
    .filter(f => f.isFile())
    .map(f => `${f.parentPath}/${f.name}`.replaceAll("\\", "/").replace(/^dist\//, ""))
    .sort();
const hash = createHash("sha256");
for (const f of files) hash.update(await readFile(`dist/${f}`));

// ?v=<package version>-<content hash> on every file the page links to, so no cache
// (browser, host or CDN) can answer a new build with an old file.
const { version } = JSON.parse(await readFile("package.json", "utf8"));
const tag = `${version}-${hash.copy().digest("hex").slice(0, 8)}`;
const VERSIONED = ["app.js", "app.css", "app.rtl.css", "manifest.webmanifest"];
let html = await readFile("dist/index.html", "utf8");
for (const f of VERSIONED) html = html.replaceAll(`="${f}"`, `="${f}?v=${tag}"`);
await writeFile("dist/index.html", html);
const assets = ["./", ...files.map(f => VERSIONED.includes(f) ? `${f}?v=${tag}` : f)];

const sw = await readFile("src/sw.js", "utf8");
hash.update(sw);
await writeFile("dist/sw.js", sw
    .replace("pocket-__VERSION__", `pocket-${hash.digest("hex").slice(0, 8)}`)
    .replace("= __ASSETS__", `= ${JSON.stringify(assets)}`));
console.log(`Built dist/ (${files.length + 1} files, v=${tag})`);
