// Cache supaya game cepat dibuka lagi dan bisa dimainkan offline (mode sendiri).
const V = 'tangsel-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = e.request.url; if (e.request.method !== 'GET' || !u.startsWith('http')) return;
  const cdn = u.includes('cdn.jsdelivr.net'), sini = u.startsWith(location.origin), berat = sini && (/\/(model|hdri|tex)\//.test(u) || /\.(webp|png|jpg|glb|mp3|ogg)(\?|$)/.test(u));
  e.respondWith((async () => {
    const c = await caches.open(V), h = await c.match(e.request); if (cdn && h) return h;
    const ambil = async () => { const r = await (sini ? fetch(u, { cache: 'no-cache' }) : fetch(e.request)); if (r.ok) await c.put(e.request, r.clone()); return r; };
    // berkas besar jarang berubah: pakai yang tersimpan, perbarui diam-diam untuk kunjungan berikutnya
    if (berat && h) { e.waitUntil(ambil().catch(() => { })); return h; }
    try { return await ambil(); } catch (x) { if (h) return h; throw x; }
  })());
});
