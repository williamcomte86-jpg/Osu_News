/* Osu_News service worker: makes the site installable and readable offline.
   Network first (always fresh when online), saved copy when offline, offline page as last resort.
   Change VERSION to force every visitor to drop the old saved copies. */
const VERSION = "osu-news-v10";
const SAVED = "osu-news-saved";   // articles saved by the visitor ("Save for later"): kept across updates
const SHELL = ["/", "/assets/css/style.css", "/assets/js/site.js", "/assets/images/logo.svg", "/offline.html", "/manifest.webmanifest", "/assets/images/app/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== SAVED).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;          // YouTube, osu!, GitHub API... untouched
  if (/^\/admin/.test(url.pathname)) return;                                     // the admin panel is never cached
  e.respondWith((async () => {
    try {
      // "no-cache": always ask GitHub Pages if the file changed (cheap: an unchanged file is not downloaded again).
      // Without it, the browser may reuse an old style.css / site.js for up to 10 minutes after an update.
      const res = await fetch(req.mode === "navigate" ? req : new Request(req, {cache: "no-cache"}));
      if (res.ok) { const c = await caches.open(VERSION); c.put(req, res.clone()); }
      return res;
    } catch (err) {
      const hit = await caches.match(req, {ignoreSearch: true});                 // data files are loaded with ?v=...
      if (hit) return hit;
      if (req.mode === "navigate") return (await caches.match("/offline.html")) || Response.error();
      return Response.error();
    }
  })());
});
