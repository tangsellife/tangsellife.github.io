// Cache supaya game cepat dibuka lagi dan bisa dimainkan offline (mode sendiri).
const V = 'tangsel-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET' || !e.request.url.startsWith('http')) return; const cdn = e.request.url.includes('cdn.jsdelivr.net');
  e.respondWith((async () => { const c = await caches.open(V), h = await c.match(e.request); if (cdn && h) return h; try { const r = await (e.request.url.startsWith(location.origin) ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)); if (r.ok) c.put(e.request, r.clone()); return r; } catch (x) { if (h) return h; throw x; } })()); });
