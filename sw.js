// Service worker (T-10): la app funciona sin internet después de la primera visita.
// Estrategia: red primero para la página (así siempre llega la versión nueva publicada),
// y si no hay conexión se usa la copia guardada. Los íconos y el manifiesto van desde caché.
const CACHE = "pacha-med-v0.17.0"; // La sube tools/version.py junto con APP_CONFIG y los ?v= de index.html (no a mano)
const ASSETS = ["./", "./index.html", "./css/app.css?v=0.17.0", "./datos/banco.js?v=0.17.0", "./js/config.js?v=0.17.0", "./js/app.js?v=0.17.0", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];

self.addEventListener("install", function (ev) {
  ev.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (ev) {
  const req = ev.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  const isPage = req.mode === "navigate" || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (isPage) {
    ev.respondWith(
      fetch(req).then(function (res) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put("./index.html", copy); });
        return res;
      }).catch(function () { return caches.match("./index.html"); })
    );
    return;
  }
  // T-43: CSS y JS propios también "red primero", para que nunca se mezcle una página nueva con estilos viejos
  if (/\.(css|js)$/.test(new URL(req.url).pathname)) {
    ev.respondWith(
      fetch(req).then(function (res) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () { return caches.match(req, { ignoreSearch: true }); })
    );
    return;
  }
  ev.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req); }));
});
