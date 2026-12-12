/* Second Look service worker: app works offline; the scam list refreshes when online. */
const CACHE = "second-look-v0.4";
const FILES = ["./", "index.html", "src/rules.js", "src/blocklist.js", "src/engine.js", "src/i18n.js", "src/ocr.js",
  "src/app.js", "manifest.webmanifest", "fonts/atkinson-400.woff2", "fonts/atkinson-700.woff2", "icon.svg", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.pathname.includes("/data/")) {
    // Scam list: try the network first so it stays fresh, fall back to the saved copy offline.
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  if (url.pathname.includes("/ocr/")) {
    // Screenshot reader (about 7 MB): saved the first time it's used, so it works offline after.
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    })));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
