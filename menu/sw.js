/* Koçak's Plus menü: hızlı açılış için önbellek.
   Sayfa ve kodlar: önce internet, olmazsa önbellek (her zaman güncel).
   Fotoğraflar, logo, yazı tipleri: önce önbellek (anında açılır).
   Menü ve fiyat verisi (Supabase) hiç önbelleğe alınmaz. */
const V = 'ks-menu-3';
const CORE = ['./', 'index.html', 'site.js', 'logo-680.webp', 'logo-s.webp', 'icon.png',
  'photos/m/latte.webp', 'photos/m/cheesecake.webp', 'photos/m/cappuccino.webp', 'photos/s/cheesecake.webp', 'photos/s/limonata.webp'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ks-menu-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const isAsset = (u) => /\.(webp|jpe?g|png|woff2)$/i.test(u.pathname) || u.hostname === 'fonts.gstatic.com' ||
  (u.hostname.endsWith('.supabase.co') && u.pathname.startsWith('/storage/v1/object/public/menu/'));

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (isAsset(u)) {
    e.respondWith(caches.open(V).then(async (c) => {
      const hit = await c.match(r);
      if (hit) return hit;
      const res = await fetch(r);
      if (res.ok || res.type === 'opaque') c.put(r, res.clone());
      return res;
    }));
    return;
  }
  const own = u.origin === location.origin && u.pathname.startsWith(new URL(self.registration.scope).pathname);
  if (own || u.hostname === 'fonts.googleapis.com') {
    e.respondWith(fetch(r).then((res) => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || Response.error())));
  }
});
