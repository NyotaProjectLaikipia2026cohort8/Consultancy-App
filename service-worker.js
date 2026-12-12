const CACHE_NAME = "consultancy-pwa-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./about.html",
  "./services.html",
  "./solutions.html",
  "./contact.html",
  "./privacy.html",
  "./terms.html",
  "./offline.html",
  "./404.html",
  "./manifest.webmanifest",
  "./assets/pwa/icon-192.svg",
  "./assets/pwa/icon-512.svg",
  "./CONSTRUCTO/assets/vendor/bootstrap/css/bootstrap.min.css",
  "./CONSTRUCTO/assets/vendor/bootstrap-icons/bootstrap-icons.css",
  "./CONSTRUCTO/assets/css/main.css",
  "./CONSTRUCTO/assets/vendor/bootstrap/js/bootstrap.bundle.min.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("consultancy-pwa-") && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match("./offline.html");
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response && response.status === 200 && response.type === "basic") {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    }))
  );
});