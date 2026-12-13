const CACHE = 'darbo-zurnalas-v6';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add('/darbo-zurnalas/')));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((name) => name.startsWith('darbo-zurnalas-') && name !== CACHE)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(networkFirst(event, url.pathname));
});

async function networkFirst(event, key) {
  const cache = await caches.open(CACHE);
  const response = await fetch(event.request).catch(() => null);
  if (response?.ok) {
    event.waitUntil(cache.put(key, response.clone()));
    return response;
  }
  return (await cache.match(key)) ?? response ?? Response.error();
}
