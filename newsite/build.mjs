// 今のページ(index.html・double/・f/・app/・sw.js)から、新しいアドレス用の一式を dist/ に作る。今のページは変えない。
// 使い方: node newsite/build.mjs
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, ".."), OUT = join(ROOT, "dist");
const OLD = "genn-mon.github.io", NEW = "kochiku-sim.com", C = JSON.parse(readFileSync(join(HERE, "settings.json"), "utf8"));
const rd = (...p) => readFileSync(join(...p), "utf8"), wr = (p, s) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); writeFileSync(join(OUT, p), s); };
const must = (ok, why) => { if (!ok) throw Error(why); }, sha = (a, s) => createHash(a).update(s).digest("hex");
const A8 = JSON.parse(rd(HERE, "a8.json"));
const count = t => t ? `<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "${t}"}'></script>` : "";
rmSync(OUT, { recursive: true, force: true });
for (const [src, path] of [["index.html", "/"], ["double/index.html", "/double/"]]) {
  let h = rd(ROOT, src);
  // f/ の部品: アドレスの文字を直した分だけ、中身の印と名前を付け直す
  h = h.replace(/const P=(\[.*?\]),T=/, (_, j) => "const P=" + JSON.stringify(JSON.parse(j).map(p => {
    const s = rd(ROOT, p.u), n = s.replaceAll(OLD, NEW), k = sha("sha256", n).slice(0, 16), u = p.u.replace(p.h, k);
    must(sha("sha256", s).startsWith(p.h) && u.includes(k), "部品の印が合わない: " + p.u);
    wr(u, n); return { ...p, u, h: k };
  })) + ",T=");
  h = h.replaceAll(OLD, NEW);
  if (!C.広告) {
    h = h.replace(/<aside class="ad[ "][\s\S]*?<\/aside>\n?/g, "").replace(/<p>このページには広告があります。.*?<\/p>/, "");
    must(!/a8\.net|広告の会社/.test(h), "広告が残っている: " + src);
  } else {
    A8.前.forEach((t, i) => { h = h.split(t).join(A8.新[i]); });
    must((h.match(/a8mat=[\w+]+/g) || []).every(x => A8.新.some(t => t.includes(x))) && !h.includes("wid=001") && h.includes("wid=002"), "新しいアドレス用のタグが無い広告がある: " + src);
  }
  const old = /<script[^>]*static\.cloudflareinsights\.com[^>]*><\/script>/; must(old.test(h), "計測のタグが見つからない: " + src);
  h = h.replace(old, count(C.計測));
  // 検索で見つかりやすい題名にする(略称「ポケチャン」を頭に、シーズンは後ろへ)。元の題名の形が変わった時は、そのまま出す
  const t = h.match(/<title>(パーティ構築シミュレーター)( ダブル（お試し版）)? (シーズン[^｜<]+)｜ポケモンチャンピオンズ( シングル)?<\/title>/);
  if (t) h = h.replace(t[0], `<title>ポケチャン ${t[1]}${t[2] || ""}｜ポケモンチャンピオンズ${t[4] || ""} ${t[3]}</title>`);
  else console.warn("題名の形が変わったので、そのまま出した: " + src);
  h = h.replace("</title>", `</title><link rel="canonical" href="https://${NEW}${path}">${C.検索の確認 ? `<meta name="google-site-verification" content="${C.検索の確認}">` : ""}`);
  must(h.split("</footer>").length === 2, "ページの下の部分が見つからない: " + src);
  h = h.replace("</footer>", '<p>前のアドレスで登録したパーティは、<a href="/hikkoshi/">ここから引き継げます</a>。</p></footer>');
  must(h.split('<footer class="w">').length === 2, "ページの下の部分の始まりが見つからない: " + src);
  h = h.replace('<footer class="w">', '<footer class="w"><section><h2>使い方・よくある質問</h2><p><a href="/tsukaikata/">使い方と、よくある質問を見る</a></p></section>');
  must(h.includes('<meta name="build"'), "版の印が無い: " + src);
  h = h.replace(/(<meta name="build" content=")\w+/, "$1" + sha("sha1", h).slice(0, 10));
  must(!h.includes(OLD), "前のアドレスが残っている: " + src);
  wr(src, h);
}
for (const f of ["app", "sw.js", "LICENSE_PokemonShowdown.txt"]) cpSync(join(ROOT, f), join(OUT, f), { recursive: true });
if (C.公開) wr("app/app.js", rd(ROOT, "app/app.js") + "\n" + rd(HERE, "annaisen.js") + (C.テスター募集 ? "\n" + rd(HERE, "tester.js") : ""));
wr("hikkoshi/index.html", rd(HERE, "hikkoshi.html"));
wr("app-ads.txt", rd(HERE, "app-ads.txt"));   // アプリ版の広告(AdMob)の確認用
wr("robots.txt", rd(HERE, "robots.txt"));     // AIの学習用のロボットだけを断る(検索は止めない)
wr("sitemap.xml", rd(HERE, "sitemap.xml"));   // Googleなどに渡すページの一覧。ページを足したらここにも足す
cpSync(join(HERE, "favicon.ico"), join(OUT, "favicon.ico"));   // 検索結果やブラウザのタブのアイコン(app/icon-512.png と同じ絵)。ページの中の rel="icon" が先に使われる
cpSync(join(HERE, "tsukaikata"), join(OUT, "tsukaikata"), { recursive: true });   // 使い方・よくある質問のページ
wr("404.html", rd(HERE, "404.html"));
wr("privacy.html", rd(HERE, "privacy.html"));   // アプリ「構築シミュ」のプライバシーポリシー。/privacy で開く。広告や計測のタグは入れない
wr("_headers", (C.公開 ? "" : "/*\n  X-Robots-Tag: noindex\n") + "/hikkoshi/*\n  X-Robots-Tag: noindex\n  X-Frame-Options: DENY\n/f/*\n  Cache-Control: public, max-age=31536000, immutable\n");
console.log("できた: dist/", { 公開: C.公開, 広告: C.広告, 計測: !!C.計測 });
