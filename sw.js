"use strict";
const cacheName = "zeitbilanz-1-" + self.registration.scope;
const page = new URL("index.html", self.registration.scope).href;
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.add(page);
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  if (
    event.request.method === "GET" &&
    (url === page || url === self.registration.scope)
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(cacheName);
        try {
          const response = await fetch(event.request);
          if (response.ok && response.type === "basic")
            await cache.put(page, response.clone());
          return response;
        } catch {
          return cache.match(page);
        }
      })(),
    );
  }
});
