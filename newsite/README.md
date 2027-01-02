# 新しいアドレス kochiku-sim.com 用
- `build.mjs`：今のページ一式から、新しいアドレス用の `dist/` を作る。Cloudflare が main への push のたびに自動で動かす。ふだんの更新のしかたは今までと同じ
- `settings.json`：公開（検索に出すか）・広告・計測
- `hikkoshi.html`：登録の引き継ぎを受け取るページ（/hikkoshi/）
- `annaisen.js`：新しいページの上に出す「前のページで登録した人はこちら」（公開が true の時だけ）
- `annai.html`：前のアドレスに出す案内。切り替えの日に、前のアドレスだけこれに替える
- privacy.html: アプリ「構築シミュ」のプライバシーポリシー。https://kochiku-sim.com/privacy で開く。文は本人が了承した物なので、変える時は本人に見せる
- sitemap.xml: Googleなどに渡すページの一覧。検索に出したいページを足したら、ここにも足す
- 検索に出る題名は `build.mjs` が付け直す（頭に「ポケチャン」）。元のページの題名は変えなくてよい
- tsukaikata/: 使い方・よくある質問のページ。https://kochiku-sim.com/tsukaikata/ で開く。機能・待ち時間・使うデータを変えたら、ここの文も直す
