/* Lifeline public offline service worker.
 *
 * Caches ONLY the generated public offline reference and static brand/manifest
 * files in an allowlist. No dynamic HTML, server functions, auth responses,
 * accounts, health readings, location or contacts are ever written to Cache
 * Storage: those stay in the network and, where the app chooses, in storage
 * owned by the page. Bump CACHE when offline.html or its assets change. */
const CACHE = "lifeline-public-offline-v2026.12.18";
const PRECACHE = ["/offline.html", "/manifest.webmanifest", "/favicon.svg"];
const PUBLIC_ASSETS = new Set(PRECACHE);
const OFFLINE_FALLBACK = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.all(PRECACHE.map((path) => cache.add(path).catch(() => undefined))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith("lifeline-public-offline-") && key !== CACHE) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const cached = await (await caches.open(CACHE)).match(OFFLINE_FALLBACK);
          return cached ?? Response.error();
        }
      })(),
    );
    return;
  }

  // Only the explicit public allowlist is cached; API/server/auth requests are
  // left completely untouched.
  if (PUBLIC_ASSETS.has(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const cached = await cache.match(url.pathname);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok && response.type === "basic") {
          await cache.put(url.pathname, response.clone());
        }
        return response;
      })(),
    );
  }
});
