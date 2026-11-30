// RX-404 offline receiver.
// Online: every request goes straight to the network and the response (including its 404 status) is passed through untouched.
// Offline: navigations fall back to a cached copy of the page, or to the receiver itself.
const CACHE = "rx404-v1";
const SHELL = ["./", "404.html", "style.css", "favicon.svg", "log/", "about/"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || e.request.mode !== "navigate") return;
  e.respondWith(
    fetch(e.request).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(e.request, { ignoreSearch: true })) || cache.match("404.html");
    })
  );
});
