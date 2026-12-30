# きせかえCSV

CSVの中身と、2つのCSVのちがいを見るためのブラウザツールです。見た目を着せ替えのように切り替えられ、画面の部品は好きな場所と大きさに置き直せます。

| 標準 | RPGウィンドウ |
| --- | --- |
| ![標準の見た目](docs/plain.png) | ![RPGウィンドウの見た目](docs/quest.png) |
| **画集** | **レトロPC** |
| ![画集の見た目](docs/book.png) | ![レトロPCの見た目](docs/retro.png) |

![レイアウト変更の画面](docs/layout.png)

![ユーザー情報の画面](docs/user.png)

## できること

- **取り込み**: ファイルの選択、ドラッグ＆ドロップ、貼り付け。文字コード（UTF-8 / Shift_JIS など）と区切り文字は自動で判定します。
- **表示**: 検索、絞り込み、並べ替え、列の表示切り替え。列の型（数値・日付・選択肢）は中身から判定します。行を押すと、全項目を縦に並べて表示します。
- **差分**: キーにする列を選んで、追加・削除・変更をセル単位で表示します。キーがないときは行の並びで比べます。空白、大文字と小文字、全角と半角のちがいは無視できます。検索や絞り込みの結果を、コピーするかCSVに書き出せます。
- **着せ替え**: 4種類の見た目に、合わせて17の色ちがい。書体は5種類（ドット、明朝、丸ゴシック、等幅、端末のゴシック）から選べます。効果音も出せます（はじめは切）。`npm start` で動かしたときは、音の種類をオリジナルと materia-ui 付属の音から、画面の上で選べます。
- **レイアウト変更**: 専用の画面で、部品の追加、移動、大きさの変更、見出しと扱うファイルの設定、削除ができます。同じ部品をいくつでも置けます。「保存」を押すまでは下書きで、「破棄」で戻せます。画面の幅ごと（12 / 8 / 4 / 1列）に覚えます。キーボードでは、⠿ を選んで矢印キーで移動、Shift＋矢印キーで大きさを変えられます。
- **ユーザー情報**: 画面の上に出す表示名と、アイコンを変えられます。アイコンは、17種類のドット絵か、手持ちの画像から選べます。取り込んだ画像は中央を正方形に切り抜き、128pxに縮めて保存します。

CSVの中身はブラウザの中だけで処理し、送信も保存もしません。ブラウザに保存するのは、見た目と配置の設定、表示名とアイコンだけです。

## 動かし方

```sh
npm install
npm start        # http://localhost:3000
npm test
npm run build    # dist/ に出力
```

## 作り

React 19 と Vite で作っています。画面の遷移は React Router です。サーバーの設定なしで置けるように、アドレスは `#/layout` や `#/user` の形にしています。

| 場所 | 役割 |
| --- | --- |
| `src/routes.jsx` / `src/pages/` | 画面の一覧と、それぞれの画面 |
| `src/App.jsx` | 全画面に共通の枠と、取り込んだCSVの管理 |
| `src/lib/csv.js` | 文字コードの判定、CSVの読み書き |
| `src/lib/diff.js` | 行と列の対応づけ、差分の計算 |
| `src/lib/columns.js` | 列の型の判定、並べ替えと検索 |
| `src/lib/parts.js` | 部品の種類、配置の型、配置の操作 |
| `src/lib/skins.js` / `src/styles/skins.css` | 見た目の一覧と、色・質感の定義 |
| `src/lib/icon.js` | アイコン画像の取り込み |
| `src/lib/fonts.js` / `src/lib/sounds.js` | 書体と効果音の一覧 |
| `src/styles/materia.css` / `tools/materia.js` | materia-ui と着せ替えのつなぎ、同梱素材の除去 |
| `src/components/PartGrid.jsx` | 見る画面とレイアウト変更で共通のグリッド |
| `src/components/LayoutEditor.jsx` | レイアウト変更の画面 |
| `src/components/LeaveGuard.jsx` | 未保存のまま移動するときの確認 |

見た目を増やすには、`skins.css` に変数の組を足し、`skins.js` に名前を足します。部品を増やすには、`parts.js` の `PART_TYPES` に1件足し、`App.jsx` の `renderPart` で中身を返します。

使っている主なライブラリは [materia-ui](https://github.com/bruceblay/materia-ui)、[React Router](https://reactrouter.com/)、[react-grid-layout](https://github.com/react-grid-layout/react-grid-layout)、[MUI X Data Grid](https://mui.com/x/react-data-grid/)（無料版）、[Papa Parse](https://www.papaparse.com/)、[jsdiff](https://github.com/kpdecker/jsdiff) です。書体は DotGothic16、Shippori Mincho、Zen Maru Gothic、M PLUS 1 Code（いずれも SIL Open Font License）を同梱しています。

materia-ui は部品だけを使い、同梱の画像・書体・音は `tools/materia.js` がビルドのときに取り除きます。残っていればビルドが失敗します。付属の音は、開発サーバーで動かしたときにだけ、インストールしたパッケージから読みます。ドット絵は、プログラムで描いたオリジナルです。

明るい配色と差分の色は、[デジタル庁デザインシステムのデザイントークン](https://github.com/digital-go-jp/design-tokens)（MIT License, Copyright (c) 2023 デジタル庁）のカラー値を元にしています。デジタル庁が作成・承認したものではありません。
