const CACHE = 'lab3d-v1';
const PAGINE = ['./', 'index.html', 'molecola.html', 'atomo.html', 'dna.html',
  'manifest.json', 'icon-192.png', 'icon-512.png'];
const ESTERNI = ['https://aframe.io/releases/1.5.0/aframe.min.js',
  'https://cdn.aframe.io/fonts/Roboto-msdf.json',
  'https://cdn.aframe.io/fonts/Roboto-msdf.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(PAGINE);
    await Promise.allSettled(ESTERNI.map(u => c.add(u)));
  }));
  self.skipWaiting();
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') {
        const copia = r.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia)));
      }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true, ignoreVary: true }))
  );
});