self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = e.request.url;
  const ours = e.request.mode === 'navigate' || url.startsWith('https://cdnjs.cloudflare.com/');
  if (e.request.method !== 'GET' || !ours) return;
  e.respondWith((async () => {
    const cache = await caches.open('findit');
    try {
      const res = await fetch(e.request);
      if (res.ok) await cache.put(e.request, res.clone());
      return res;
    } catch {
      return (await cache.match(e.request, {ignoreSearch: true, ignoreVary: true})) || Response.error();
    }
  })());
});
