// Hub cache: page = network-first (always fresh when online); apps/assets/tools = stale-while-revalidate (instant)
const C = 'hub-v9';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['/', '/assets/p5e-logo.svg'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (r.mode === 'navigate' && (u.pathname === '/' || u.pathname === '/index.html')) {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put('/', cp)); return res; }).catch(() => caches.match('/')));
    return;
  }
  // tool pages (opened directly or inside the hub iframe): network-first, so an update shows at once; cache = offline fallback
  if ((r.mode === 'navigate' || r.destination === 'iframe' || r.destination === 'document') && /^\/(apps|pdf-to-word|rup-pheap-chbas|ggth-ggs|id-card-komar|bos-chhnaot|class-admin|jousjol-word|chos-thngai-khe)\//.test(u.pathname)) {
    e.respondWith(caches.open(C).then(c => fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => c.match(r, { ignoreSearch: true }))));
    return;
  }
  if (/^\/(apps|assets|pdf-to-word|rup-pheap-chbas|ggth-ggs|id-card-komar|bos-chhnaot|class-admin|jousjol-word|chos-thngai-khe)\//.test(u.pathname)) {
    e.respondWith(caches.open(C).then(c => c.match(r).then(hit => {
      const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
  }
});
