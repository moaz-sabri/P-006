// Minimal static server for dist/, bound to this machine only.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";

const root = resolve("dist");
const port = Number(process.env.PORT) || 8036;
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };

createServer(async (req, res) => {
    try {
        const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
        const file = join(root, path.endsWith("/") ? `${path}index.html` : path);
        if (!file.startsWith(root + sep)) throw new Error("outside root");
        const body = await readFile(file);
        res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" });
        res.end(body);
    } catch {
        res.writeHead(404).end("Not found");
    }
}).listen(port, process.env.HOST || "127.0.0.1", () => console.log(`Pocket: http://127.0.0.1:${port}`));
