/* Govori — service worker
   Pri svakoj izmjeni aplikacije promijeni broj verzije u sljedećem retku
   (npr. govori-v2), da mobiteli povuku novu verziju. */
var VERZIJA = 'govori-v2';

var DATOTEKE = [
  './',
  './index.html',
  './manifest.json',
  './ikona-192.png',
  './ikona-512.png'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(VERZIJA).then(function(c){ return c.addAll(DATOTEKE); })
      .then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(kljucevi){
      return Promise.all(kljucevi.map(function(k){
        if (k !== VERZIJA) return caches.delete(k);
      }));
    }).then(function(){ return self.clients.claim(); })
  );
});

/* Prvo iz memorije (radi bez interneta), a u pozadini se osvježi s mreže. */
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function(spremljeno){
      var smreze = fetch(e.request).then(function(odgovor){
        if (odgovor && odgovor.status === 200 && odgovor.type === 'basic'){
          var kopija = odgovor.clone();
          caches.open(VERZIJA).then(function(c){ c.put(e.request, kopija); });
        }
        return odgovor;
      }).catch(function(){ return spremljeno; });
      return spremljeno || smreze;
    })
  );
});
