// ページを開くたびにサーバーへ更新を確認する(接続できないときは、ブラウザに残っているページを使う)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.delete("cocArchiveAppIcon").then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  if(e.request.mode !== "navigate") return;
  const url = e.request.url;
  e.respondWith(
    fetch(url, {cache:"no-cache"})
      .then(res => res.redirected ? Response.redirect(res.url) : res)
      .catch(() => fetch(url, {cache:"force-cache"}))
  );
});
