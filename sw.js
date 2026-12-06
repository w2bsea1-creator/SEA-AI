/* SEA AI — Service Worker (offline shell + cache-first static assets) */
  const CACHE = "sea-ai-v52";
  const ASSETS = [
    "./",
    "./index.html",
    "./download.html",
    "./about.html",
    "./styles.css",
    "./app.js",
    "./manifest.json",
    "./google9a42fe65a4794427.html",
    "./icons/icon-192.png",
    "./icons/icon-512.png",
    "./bg-cosmos.jpg",
    "./bg-aurora.jpg",
    "./bg-ghost.jpg",
    "./bg-ocean.jpg",
    "./bg-sea.jpg",
    "./bg-fire.jpg",
    "./bg-ice.jpg",
    "./bg-storm.jpg",
    "./bg-galaxy.jpg",
    "./bg-sakura.jpg",
  ];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim()).then(() =>
      self.clients.matchAll().then((cs) => cs.forEach((c) => c.postMessage({ type: "SEA_NEW_BUILD" })))
    )
  );
});
self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SEA_SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // API + same-origin POST: always network (never cache AI responses)
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  // Network-first for HTML/JS (so updates arrive immediately), cache fallback
  if (url.pathname.endsWith(".html") || url.pathname.endsWith(".js") || url.pathname === "/") {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }
  // Network-first for CSS too (updates arrive immediately)
  if (url.pathname.endsWith(".css")) {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }
  // cache-first for icons/images
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const fetched = fetch(e.request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetched;
    })
  );
});
