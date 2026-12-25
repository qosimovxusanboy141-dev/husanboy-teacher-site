// Husanboy Teacher: ilova qobig'i + dars audio Smart Cache (ht-media-v1)
const C = "ht-shell-v3";
const MEDIA_CACHE = "ht-media-v1";
const CDN_HOST = "qosimovxusanboy141-dev.github.io";
const SCOPE = new URL("./", self.location.href).pathname;

self.addEventListener("install", () => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== C && k !== MEDIA_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);

  // Dars audio fayllarini (MP3) bir marta eshitilgach qurilmada oflayn saqlab qo'yish (CacheFirst)
  if (u.hostname === CDN_HOST && u.pathname.endsWith(".mp3")) {
    e.respondWith(
      caches.open(MEDIA_CACHE).then((cache) =>
        cache.match(e.request).then((hit) => {
          if (hit) return hit;
          return fetch(e.request).then((r) => {
            if (r.ok && r.status === 200) cache.put(e.request, r.clone());
            return r;
          });
        })
      )
    );
    return;
  }

  if (u.origin !== location.origin || u.pathname.startsWith(SCOPE + "kurs/") || u.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok && (u.pathname === SCOPE || u.pathname === SCOPE + "index.html" || u.pathname.startsWith(SCOPE + "assets/") || u.pathname.startsWith(SCOPE + "icons/"))) {
        const copy = r.clone(); caches.open(C).then((c) => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request).then((m) => m || caches.match(SCOPE)))
  );
});
