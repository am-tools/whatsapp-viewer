const CACHE = 'wav-v1';
const ASSETS = ['./', './index.html', './sw.js'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS).catch(function(){}); }));
  self.skipWaiting();
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  const req = e.request;
  if(req.method !== 'GET') return;
  if(req.mode === 'navigate'){
    e.respondWith(
      fetch(req).then(function(res){
        const cp = res.clone();
        caches.open(CACHE).then(function(c){ c.put('./index.html', cp); }).catch(function(){});
        return res;
      }).catch(function(){
        return caches.match('./index.html').then(function(r){ return r || caches.match('./'); });
      })
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function(hit){
      if(hit) return hit;
      return fetch(req).then(function(res){
        const cp = res.clone();
        caches.open(CACHE).then(function(c){ c.put(req, cp); }).catch(function(){});
        return res;
      });
    })
  );
});
