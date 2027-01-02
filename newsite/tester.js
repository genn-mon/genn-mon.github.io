// Android版のテスター募集の案内。build.mjs が、settings.json の「テスター募集」が true の時だけ app/app.js の後ろに足す（アプリ版は app.js を外すので出ない）
// iPhone の人は参加できないので出さない。× を押した人には、もう出さない
(() => {
  const K = "partyBuilderTester", ua = navigator.userAgent, head = document.querySelector("header.w h2.hs");
  if (!head || /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return;
  try { if (localStorage[K]) return; } catch (e) {}
  const el = h => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstChild; };
  const step = (n, t, s, u, b) => `<li style="display:grid;grid-template-columns:2em 1fr;gap:2px 6px;margin:14px 0"><b class="g" style="font-size:22px;line-height:1.3">${n}</b><div><b>${t}</b><br><span style="font-size:14px">${s}</span><br><a href="${u}" target="_blank" rel="noopener" style="display:inline-block;margin-top:6px;padding:9px 16px;border:3px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font-weight:900;text-decoration:none">${b}</a></div></li>`;
  const dlg = el(`<dialog id="tsd" aria-labelledby="tsh"><h2 id="tsh" style="font-size:22px">Android版のテスター募集</h2>
    <p style="margin:10px 0">シミュのほかに、対戦の記録やダメージ計算も使えるアプリです。<b>お礼に、テスト期間中と正式リリース後の1か月、応援プランが無料</b>になります。</p>
    <p style="margin:10px 0">Google Playで正式に公開するには、<b>12人以上に14日間続けてテストに参加してもらう決まり</b>があります。力を貸してもらえるとうれしいです！</p>
    <p style="margin:10px 0;font-size:14px"><b>3つとも同じGoogleアカウント</b>で、①から順番にお願いします。Xなどのアプリの中で見ている時は、先にChromeで開き直してください。</p>
    <ol style="list-style:none;margin:0;padding:0">${step(1, "グループに参加する", "開いたページで、参加のボタンを押します。", "https://groups.google.com/g/kochiku-sim-testers", "グループを開く")}${step(2, "テスターになる", "「テスターになる」を押します。", "https://play.google.com/apps/testing/com.gennmon.koutikusimu", "テストのページを開く")}${step(3, "アプリを入れる", "Google Playから、ふつうのアプリと同じように入れます。", "https://play.google.com/store/apps/details?id=com.gennmon.koutikusimu", "Google Playを開く")}</ol>
    <ul style="margin:12px 0;padding-left:1.3em;font-size:14px"><li>対象は、日本の13歳以上で、Androidの方です</li><li>14日間以上、アプリを消さずに参加をお願いします</li><li>メールアドレスは、ほかの参加者には見えません（運営の管理画面には表示されます。テスト以外には使いません）</li></ul>
    <div class="bar"><button class="go">とじる</button></div></dialog>`);
  const box = el('<div id="ts" style="display:flex;max-width:560px;margin-top:12px;align-items:center;gap:8px;padding:6px 6px 6px 12px;border:3px solid var(--line);border-radius:12px;background:var(--pane);font-weight:700"><span style="flex:1;line-height:1.35;word-break:keep-all">Android版アプリの<wbr>テスター募集中</span><button data-k="1" style="flex:none">くわしく</button><button data-k="0" aria-label="この案内を消す" style="flex:none;min-width:44px;padding:4px 10px">×</button></div>');
  box.onclick = e => {
    const k = e.target.dataset.k;
    if (k === "1") dlg.showModal();
    if (k === "0") { box.remove(); try { localStorage[K] = "x"; } catch (x) {} }
  };
  dlg.querySelector(".bar button").onclick = () => dlg.close();
  head.before(box); document.body.append(dlg);
})();
