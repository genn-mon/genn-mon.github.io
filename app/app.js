// 「ホーム画面に追加」のボタンと、アプリで開いた時の「新しい版があります」。シングルとダブルの両方で使う。
(() => {
  const app = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const el = h => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstChild; };
  const sw = () => navigator.serviceWorker?.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
  // 開きっぱなしの人に知らせる。ブラウザでもアプリでも、戻ってきた時と、見ている間は10分ごとに調べる。
  // 計算中(prog)と、共有のURLを見ている間(shr・seen。直した入力が保存されない)は出さない
  const mine = document.querySelector('meta[name="build"]')?.content; let last = Date.now(), bar;
  const look = async () => {
    if (document.hidden || bar || document.querySelector("#prog:not([hidden]), #shr[role=status]:not([hidden]), #seen:not([hidden])") || !mine || Date.now() - last < 6e4) return;
    last = Date.now();
    try {
      const stop = new AbortController, r = await fetch(location.pathname, { cache: "no-store", headers: { Range: "bytes=0-1023" }, signal: stop.signal });
      if (!r.ok) return;
      const { value } = await r.body.getReader().read(); stop.abort();
      const now = new TextDecoder().decode(value).match(/name="build" content="(\w+)"/)?.[1];
      if (!now || now === mine || bar) return;
      bar = el('<div role="status" style="position:fixed;z-index:9;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:560px;margin:auto;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:10px 14px;border:3px solid var(--line);border-radius:12px;background:var(--pane);font-weight:700"><span style="flex:1 1 100%">新しい版があります。入力は残りますが、出ている結果は消えます。</span><button data-k="1" class="go">更新する</button><button data-k="0">あとで</button></div>');
      bar.onclick = e => { const k = e.target.dataset?.k; if (k === "1") location.reload(); if (k === "0") bar.remove(); };
      document.body.append(bar);
    } catch (x) {}
  };
  document.addEventListener("visibilitychange", look); addEventListener("pageshow", look); setInterval(look, 6e5);
  // 前に使ったことがある人に、直した事を1回だけ知らせる（シングルだけ）
  const NEWS = "fast1", say = "シミュの計算が速くなりました！前より短い時間で結果が出ます。";
  try {
    const old = !!localStorage.partyBuilder, seen = localStorage.partyBuilderNews === NEWS;
    if (location.pathname.replace(/index\.html$/, "") === "/") {
      localStorage.partyBuilderNews = NEWS;
      if (old && !seen) {
        const n = el('<div role="status" id="news" style="position:fixed;z-index:9;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:560px;margin:auto;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:10px 14px;border:3px solid var(--line);border-radius:12px;background:var(--pane);font-weight:700"><span style="flex:1 1 200px"></span><button class="go">とじる</button></div>');
        n.firstChild.textContent = say; n.lastChild.onclick = () => n.remove(); document.body.append(n); setTimeout(() => n.remove(), 15000);
      }
    }
  } catch (x) {}
  if (app) { sw(); navigator.storage?.persist?.().catch(() => {}); return; }
  let ask = null;
  const place = document.querySelector("header.w") || document.querySelector("header"); if (!place) return;
  const box = el('<div class="shr" hidden><span>アプリのように使えます。無料で、ストアも登録もいりません。</span><button>ホーム画面に追加</button></div>'), btn = box.lastChild;
  const li = a => "<ol style='margin:10px 0;padding-left:1.5em'>" + a.map(x => "<li style='margin:6px 0'>" + x + "</li>").join("") + "</ol>";
  const how = ios
    ? li(["Safariでこのページを開く（Xなどのアプリの中で開いている時は、先にSafariで開き直す）", "<b>共有ボタン</b>（四角から上に矢印が出ているマーク）を押す。見当たらない時は「…」の中", "<b>「ホーム画面に追加」</b>を選んで「追加」を押す"])
      + "<p style='font-size:14px;margin:8px 0'>今までに登録したパーティは、アプリに引き継がれないことがあります。先に「文字でコピー」で控えて、アプリの「テキストから読み込む」に貼ってください。</p>"
    : li(["Chromeでこのページを開く（Xなどのアプリの中で開いている時は、先にChromeで開き直す）", "右上の<b>「︙」</b>を押す", "<b>「ホーム画面に追加」</b>を選んで「インストール」か「追加」を押す"]);
  const dlg = el('<dialog aria-labelledby="aph"><h2 id="aph" style="font-size:22px">ホーム画面に追加</h2>' + how + '<div class="bar"><button class="go">とじる</button></div></dialog>');
  dlg.querySelector("button").onclick = () => dlg.close();
  btn.onclick = async () => {
    if (!ask) return dlg.showModal();
    const a = ask; ask = null; a.prompt(); await a.userChoice.catch(() => {});
    if (!ios && !android) box.hidden = true;
  };
  place.append(box); document.body.append(dlg); box.hidden = !(ios || android);
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; box.hidden = false; });
  addEventListener("appinstalled", () => { box.hidden = true; sw(); });
})();
