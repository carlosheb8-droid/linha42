/* guarda o app no aparelho: abre sem internet. a versão nova só entra se chegou inteira */
const V = 'linha42-68e84c15c0', CASCA = ['./', 'archivo.woff2', 'icone-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CASCA.map(u => new Request(`${u}?${V}`, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('linha42-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
