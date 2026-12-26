/* Offline support. Online, players always get the newest files. Offline, or on a very
   slow connection, they get the copies saved here. Add any new file to FILES. */
const CACHE = 'math-racers-v1', FONTS = 'math-racers-fonts-v1';
const FILES = ['./', 'index.html', 'style.css', 'problems.js', 'multiply.js', 'divide.js', 'fractions.js', 'art.js', 'game.js', 'puzzles.js', 'adults.js', 'app.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-180.png'];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Baloo+2:wght@700;800&display=swap';

// Fonts are a bonus: without them the game falls back to the device's own
async function saveFonts() {
  const cache = await caches.open(FONTS), res = await fetch(FONT_CSS);
  if (!res.ok) return;
  await cache.put(FONT_CSS, res.clone());
  const css = await res.text(), latin = css.split('/* latin */').slice(1).map(b => (b.match(/url\((https:[^)]+)\)/) || [])[1]).filter(Boolean);
  await Promise.all([...new Set(latin)].map(async u => { const r = await fetch(u); if (r.ok) await cache.put(u, r); }));
}
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => saveFonts().catch(() => {})));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  // Only this game's old copies: other sites at the same address share this storage
  for (const k of await caches.keys()) if (k.startsWith('math-racers-') && k !== CACHE && k !== FONTS) await caches.delete(k);
  await self.clients.claim();
})()));

async function newest(req) {
  const cache = await caches.open(CACHE);
  const saved = () => cache.match(req, {ignoreSearch: true}).then(r => r || (req.mode === 'navigate' ? cache.match('index.html') : undefined));
  const net = fetch(req.mode === 'navigate' ? req : new Request(req, {cache: 'no-cache'})).then(r => { if (r.ok && r.status === 200) cache.put(req, r.clone()); return r; });
  const slow = new Promise(done => setTimeout(done, 3000)).then(saved);
  try { return await Promise.race([net, slow.then(r => r || net)]); }
  catch { return (await saved()) || Response.error(); }
}
async function font(req) {
  const cache = await caches.open(FONTS), hit = await cache.match(req.url);
  if (hit) return hit;
  const r = await fetch(req); if (r.ok) cache.put(req.url, r.clone());
  return r;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin && u.href.startsWith(self.registration.scope)) e.respondWith(newest(e.request));
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(font(e.request));
});
