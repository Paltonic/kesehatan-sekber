// Menyimpan tampilan aplikasi supaya tetap terbuka saat sinyal jelek. Data pasien tidak disimpan di sini.
const CACHE = 'pos-kesehatan-v1';
// Saat dipasang, simpan halaman beserta semua file yang disebut di dalamnya.
async function siapkan() {
  const c = await caches.open(CACHE);
  const r = await fetch('/', { cache: 'reload' });
  const html = await r.clone().text();
  await c.put('/', r);
  await c.addAll([...new Set(html.match(/\/_next\/static\/[^"'\\ )]+/g) || [])]);
}
self.addEventListener('install', (e) => e.waitUntil(siapkan().then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const simpan = (r, kunci) => { if (r.ok) { const s = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(kunci, s))); } return r; };
  // Halaman: selalu ambil versi terbaru, pakai simpanan hanya kalau offline.
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).then((r) => simpan(r, '/')).catch(() => caches.match('/')));
  // File build punya nama unik, jadi aman diambil dari simpanan.
  else if (url.pathname.startsWith('/_next/static/')) e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request).then((r) => simpan(r, e.request))));
});
