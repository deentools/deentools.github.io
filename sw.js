/* Deen Tools service worker — offline tools. Stale-while-revalidate for
   same-origin pages/assets; external APIs (Aladhan) always use network. */
var CACHE = "deen-tools-v1";
var SHELL = ["./", "index.html", "privacy.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "assets/style.css", "assets/i18n.js", "tools/prayer-times.html", "tools/qibla.html", "tools/hijri.html", "tools/zakat.html", "tools/tasbih.html", "tools/ramadan.html", "tools/inheritance.html", "tools/names-of-allah.html", "tools/fidyah-kaffarah.html", "tools/daily-duas.html", "tools/rakats-guide.html", "tools/hajj-umrah-checklist.html", "tools/baby-names.html", "assets/prayer-times.js", "assets/qibla.js", "assets/hijri.js", "assets/zakat.js", "assets/tasbih.js", "assets/ramadan.js", "assets/inheritance.js"];
self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(function (hit) {
    var network = fetch(event.request).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(event.request, copy); }); }
      return res;
    }).catch(function () { return hit || Response.error(); });
    return hit || network;
  }));
});
