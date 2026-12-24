// 電波がなくても遊べるようにする。つながるときは、いつも新しいファイルを使う（古い版が残らない）
const C = 'umare-1', off = new Set();
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C), r = await fetch('./', { cache: 'no-cache' }), t = await r.clone().text(); await c.put('./', r);
  const L = [...t.matchAll(/(?:src|href)="((?!https?:|data:|#)[^"]+\.(?:js|css|png|json))"/g)].map(m => m[1]); await c.addAll([...new Set(L)].map(u => new Request(u, { cache: 'no-cache' }))); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('umare-') && k !== C) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), mine = u.origin === location.origin, font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (q.method !== 'GET' || !(mine || font)) return;
  e.respondWith((async () => {
    const c = await caches.open(C), nav = q.mode === 'navigate', key = nav ? './' : q, hit = () => c.match(key, { ignoreSearch: nav });
    if (u.hostname === 'fonts.gstatic.com') { const h = await hit(); if (h) return h; const r = await fetch(q); if (r.ok) e.waitUntil(c.put(key, r.clone())); return r; }
    // ページ本体が取れなかった回は、残りも手元の写しでそろえる（新旧のファイルを混ぜない）
    if (!nav && mine && off.has(e.clientId)) { const h = await hit(); if (h) return h; }
    try {
      const net = fetch(q, mine ? { cache: 'no-cache' } : {}), r = nav && await hit() ? await Promise.race([net, new Promise((_, n) => setTimeout(n, 5000))]) : await net;
      if (r.ok) e.waitUntil(c.put(key, r.clone())); else if (nav && r.status >= 500) throw 0; return r;
    } catch (x) { if (nav) off.add(e.resultingClientId); const h = await hit(); if (h) return h; throw x; }
  })());
});
