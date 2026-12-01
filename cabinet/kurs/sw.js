/* Husanboy Teacher — kurs sahifalari uchun oflayn xizmatchi (service worker).
   © Qosimov Husanboy Madaminjon o'g'li. Ruxsatsiz tarqatish taqiqlanadi.
   - Audio (mp3): avval keshdan, bo'lmasa internetdan olib keshga yoziladi ("Internetsiz ishlash" tugmasi shu orqali ishlaydi).
   - Sahifalar: avval internetdan (yangi versiya), internet bo'lmasa keshdan.
   - Boshqa fayllar (js/css/rasm): keshdan darhol, orqada yangilanadi. */
const AUDIO = 'ez-audio-v1', PAGES = 'ez-pages-v1', STATIC = 'ez-static-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const keep = [AUDIO, PAGES, STATIC];
  for (const k of await caches.keys()) if (k.startsWith('ez-') && !keep.includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));
const isAudio = (u) => /\.mp3(\?|$)/i.test(u.pathname);
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (isAudio(url)) { e.respondWith(audio(url)); return; }
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate' || /\.html?$/.test(url.pathname)) { e.respondWith(networkFirst(req)); return; }
  e.respondWith(staleWhileRevalidate(req));
});
async function audio(url) {
  const key = url.href.split('#')[0], c = await caches.open(AUDIO);
  const hit = await c.match(key); if (hit) return hit;
  try {
    const r = await fetch(key, { mode: 'cors', credentials: 'omit' });
    if (r.ok && r.status === 200) c.put(key, r.clone()).catch(() => {});
    return r;
  } catch (err) { return new Response('', { status: 504, statusText: 'offline' }); }
}
async function networkFirst(req) {
  const c = await caches.open(PAGES);
  try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()).catch(() => {}); return r; }
  catch (err) { return (await c.match(req, { ignoreSearch: true })) || new Response('<h1>Internet yo‘q</h1>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }); }
}
async function staleWhileRevalidate(req) {
  const c = await caches.open(STATIC), hit = await c.match(req);
  const net = fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()).catch(() => {}); return r; }).catch(() => hit);
  return hit || net;
}
