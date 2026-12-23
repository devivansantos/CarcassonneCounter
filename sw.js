// Sube la versión (v1 -> v2...) cada vez que cambies archivos de la app
const CACHE = "carcassonne-v1";

// Archivos propios de la app
const LOCAL_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./carcassonne_logo.png",
  "./corona3.png",
  "./puntos3.png",
  "./fondo25.jpg",
  "./meeple3d.png",
  "./laurel.png",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      // Se añaden de uno en uno: si falta alguno, no se rompe la instalación
      Promise.all(LOCAL_FILES.map(url => cache.add(url).catch(() => null)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache primero; si no está, red y se guarda (Tailwind CDN y Google Fonts
// se cachean solos la primera vez que abres la app con internet)
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) {
        // Actualiza en segundo plano para la próxima vez
        fetch(event.request).then(resp => {
          if (resp && (resp.ok || resp.type === "opaque")) {
            caches.open(CACHE).then(c => c.put(event.request, resp));
          }
        }).catch(() => {});
        return cached;
      }
      return fetch(event.request).then(resp => {
        if (resp && (resp.ok || resp.type === "opaque")) {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(event.request, copy));
        }
        return resp;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
