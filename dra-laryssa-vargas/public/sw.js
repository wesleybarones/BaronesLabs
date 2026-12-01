// Service worker mínimo: só mostra a página "sem internet" quando a conexão cai.
// O site em si sempre vem da rede (nada de cache antigo).
const CACHE = 'dra-laryssa-offline-v1'
const ARQUIVOS = [
  '/offline.html',
  '/erro-base.css',
  '/logo/mono-escuro.png',
  '/favicon.png',
  '/fonts/cormorant-garamond-latin-500-normal.woff2',
  '/fonts/cormorant-garamond-latin-500-italic.woff2',
  '/fonts/jost-latin-400-normal.woff2',
  '/fonts/jost-latin-500-normal.woff2',
]

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  // navegação: tenta a rede; sem conexão, mostra a página offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/offline.html')))
    return
  }
  // arquivos da página offline: rede primeiro, cache como reserva
  const url = new URL(req.url)
  if (url.origin === location.origin && ARQUIVOS.includes(url.pathname)) {
    e.respondWith(fetch(req).catch(() => caches.match(url.pathname)))
  }
})
