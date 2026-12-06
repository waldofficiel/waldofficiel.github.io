// Cache hors-ligne du jeu Wald Royale (3D)
var V = 'wald-royale-3d-v174';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'three.min.js', 'polo3d.js', 'skins.js', 'anim.js', 'nature.js', 'weapons3d.js', 'bus3d.js', 'loot3d.js', 'deco3d.js', 'city.js', 'GLTFLoader.js', 'SkeletonUtils.js', 'interiors.js', 'optimize.js', 'props.js', 'trees.js', 'zombies.js', 'faune.js', 'survie.js', 'net.js', 'wgfire.js', 'signs.js', 'polo3d.html', 'avatar.jpg', 'logo.jpg', 'sons/polo.mp3', 'sons/wald_off.mp3', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); if (r.ok && new URL(e.request.url).origin === location.origin) caches.open(V).then(function (c) { c.put(e.request, cp); }); return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || caches.match('./'); }); }));
});
