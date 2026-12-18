const C='pm-v18',F=['./','index.html','app.js','konstr.js','data.js','mattress3d.js','xlsx.style.min.js','i18n.js','manifest.json','icon-192.png','icon-512.png','img/sk-elit-s.jpg','img/sk-elit.jpg','img/sk-zimaleto-s.jpg','img/sk-zimaleto.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request))));
