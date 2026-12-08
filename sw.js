const C="pip-v2",F=["./","index.html","css/style.css","js/i18n.js","js/content.js","js/app.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener("fetch",e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
