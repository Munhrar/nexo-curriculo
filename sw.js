/* Service worker do Nexo — cache-first para funcionar offline (PWA) */
const CACHE = "nexo-cache-v2";
const ASSETS = [
  "index.html",
  "modelos.html",
  "editor.html",
  "carta.html",
  "ats.html",
  "styles.css",
  "resume-templates.css",
  "templates-data.js",
  "resume-renderer.js",
  "app.js","freya-nuvem-nexo.js","freya-nexo-ui.js","freya-ligacao-nexo.js",
  "editor.js",
  "editor.css",
  "manifest.json",
  "icon.svg"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Estratégia: cache-first, com atualização em segundo plano para rede
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  // Só cacheia mesmo da nossa origem (ignora fontes Google e imagens externas)
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
