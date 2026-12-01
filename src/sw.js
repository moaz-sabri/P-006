// Offline shell. __VERSION__ and __ASSETS__ are filled in by scripts/build.mjs.
const CACHE = "pocket-__VERSION__";
const ASSETS = __ASSETS__;

self.addEventListener("install", e => e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting())));

self.addEventListener("activate", e => e.waitUntil(
    caches.keys()
        .then(keys => Promise.all(keys.filter(k => k.startsWith("pocket-") && k !== CACHE).map(k => caches.delete(k))))
        .then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
    if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
    // The query is the file version, so it only may be ignored for page addresses.
    e.respondWith(caches.match(e.request, { ignoreSearch: e.request.mode === "navigate" }).then(hit => hit || fetch(e.request)));
});

self.addEventListener("notificationclick", e => {
    e.notification.close();
    e.waitUntil(self.clients.openWindow("./"));
});
