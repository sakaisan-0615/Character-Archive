// アプリのアイコンを、利用者が設定した画像に差し替える
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = e.request.url.split("?")[0];
  if(!/\/icon-(192|512)\.png$/.test(url)) return;
  e.respondWith(
    caches.open("cocArchiveAppIcon")
      .then(cache => cache.match(url))
      .then(saved => saved || fetch(e.request))
  );
});
