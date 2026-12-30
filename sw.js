// ホーム画面のアプリで、電波が無い時も開けるようにする。
// ページは毎回ネットの最新を先に見る。つながらない時だけ、しまっておいた物を出す（古い版を見せ続けないため）。
// やめたい時は、この中身を「入れた物を消して unregister する」だけの sw.js に替えて公開する（ファイルを消すだけでは止まらない）。
const PAGE = "pages-1", FONT = "fonts-1", PATHS = ["/", "/double/", "/app/app.js"];
const key = u => u.pathname.replace(/index\.html$/, "");
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil((async () => {
  const open = (await clients.matchAll({ includeUncontrolled: true, type: "window" })).map(c => key(new URL(c.url)));
  const c = await caches.open(PAGE);
  await Promise.allSettled(PATHS.filter(p => p === "/app/app.js" || open.includes(p)).map(p => c.add(p)));
})()); });
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== PAGE && k !== FONT) await caches.delete(k);
  await clients.claim();
})()));
async function latest(e, k) {
  const c = await caches.open(PAGE), net = fetch(k, { cache: "no-cache" }).then(r => {
    if (r.ok) e.waitUntil(c.put(k, r.clone()).catch(() => {}));
    return r;
  });
  net.catch(() => {});
  try {
    const r = await Promise.race([net, new Promise((_, ng) => setTimeout(ng, 8000, Error("slow")))]);
    if (r.status < 500) return r;
    return await c.match(k) || r;
  } catch (x) { return await c.match(k) || net; }
}
async function font(e) {
  const c = await caches.open(FONT), old = await c.match(e.request);
  if (old && e.request.url.includes("fonts.gstatic.com")) return old;   // 文字の形のファイルは中身が変わらない
  const net = fetch(e.request).then(r => { if (r.ok || r.type === "opaque") e.waitUntil(c.put(e.request, r.clone()).catch(() => {})); return r; });
  if (old) { e.waitUntil(net.catch(() => {})); return old; }
  return net;
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || e.request.headers.has("range")) return;
  if (u.origin === location.origin && PATHS.includes(key(u))) return e.respondWith(latest(e, key(u)));
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") return e.respondWith(font(e));
  // 広告・アクセス数などには触らない
});
