// アプリのアイコンを、利用者が設定した画像に差し替える
const CACHE = "cocArchiveAppIcon";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = e.request.url.split("?")[0];
  if(/\/icon-(192|512)\.png$/.test(url)){
    e.respondWith(caches.open(CACHE).then(c => c.match(url)).then(saved => saved || fetch(e.request)));
  }else if(url.endsWith("/manifest.webmanifest")){
    e.respondWith(customManifest(e.request));
  }
});
// カスタム画像があるときは、アイコンのURLに画像ごとの番号を付けて、古い画像の使い回しを防ぐ
async function customManifest(request){
  const cache = await caches.open(CACHE);
  const saved = await cache.match(new URL("icon-512.png", request.url).href);
  if(!saved) return fetch(request);
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-1", await saved.arrayBuffer()));
  const version = [...bytes.slice(0, 6)].map(b => b.toString(16).padStart(2, "0")).join("");
  const manifest = await (await fetch(request)).json();
  manifest.icons.forEach(icon => icon.src = icon.src.split("?")[0] + "?v=" + version);
  return new Response(JSON.stringify(manifest), {headers:{"Content-Type":"application/manifest+json", "Cache-Control":"no-store"}});
}
