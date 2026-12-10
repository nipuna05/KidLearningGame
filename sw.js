// Network-first: always try fresh files, fall back to cache when offline.
const C = "pip-v53", F = ["./", "index.html", "css/style.css", "js/i18n.js", "js/content.js", "js/app.js", "js/pip.js", "js/spell.js", "js/custom.js", "js/recovery.js", "js/whatsnew.js", "js/config.js", "js/bank-science.js", "js/bank-world.js", "js/bank-english.js", "js/si-science.js", "js/si-world.js", "js/si-extra.js", "privacy.html", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all(F.map(u => fetch(new Request(u, { cache: "reload" })).then(r => r.ok && c.put(u, r)).catch(() => {}))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
