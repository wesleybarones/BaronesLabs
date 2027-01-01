// Guarda o jogo no aparelho para abrir sem internet.
// Abre na hora pela cópia guardada e busca a versão nova para a próxima vez.
const CAIXA = 'caos-na-sala-v1';
const ARQUIVOS = ['/', '/manifest.webmanifest', '/icone-192.png', '/icone-512.png', '/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CAIXA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const chave = e.request.mode === 'navigate' ? '/' : u.pathname;
  const rede = fetch(e.request).then(async r => {
    if (r.ok && !r.redirected && ARQUIVOS.includes(chave)) (await caches.open(CAIXA)).put(chave, r.clone());
    return r;
  });
  e.waitUntil(rede.catch(() => {}));
  e.respondWith(caches.match(chave).then(c => c || rede));
});
