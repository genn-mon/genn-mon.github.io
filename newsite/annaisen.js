// 新しいアドレスだけの案内：「前のページで登録した人はこちら」。build.mjs が、公開している時だけ app/app.js の後ろに足す（アプリ版は app.js を外すので出ない）
(() => {
  const K = "partyBuilderHikkoshi", top = document.querySelector("nav.rb");
  try { if (!top || localStorage[K] || Date.now() > Date.parse("2027-04-01")) return; } catch (e) { return; }
  const app = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, d = document.createElement("div");
  d.id = "hk"; d.className = "w"; d.style.cssText = "display:flex;align-items:center;gap:8px;padding-top:10px;padding-bottom:0;font-size:14px;font-weight:700";
  d.innerHTML = '<a style="color:inherit;padding:8px 0" href="' + (app ? "/hikkoshi/" : "https://genn-mon.github.io/") + '">前のページで登録した人はこちら</a><button aria-label="この案内を消す" style="min-width:44px;padding:4px 10px">×</button>';
  d.lastChild.onclick = () => { d.remove(); try { localStorage[K] = "x"; } catch (e) {} };
  top.before(d);
})();
