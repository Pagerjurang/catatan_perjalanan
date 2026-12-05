// Simpan halaman agar tetap bisa dibuka tanpa sinyal.
// Setiap kali isi index.html diubah, naikkan angka versi di bawah (v1 -> v2, dst).
const CACHE = 'catatan-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'img/hero.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Ambil versi terbaru jika ada sinyal; jika tidak, pakai simpanan.
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) {
        const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html')))
  );
});
