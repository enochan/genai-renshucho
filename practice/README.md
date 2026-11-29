# 生成AI練習帖

就労移行支援の訓練で、生成AI（Gemini と ChatGPT を想定）の使い方を、少しずつ手で練習する静的サイトです。

返事はすべて練習用の作り物です。本物のAIには接続しません。ログインはありません。

全体のねらいと、15ステージの構成は [PLAN.md](PLAN.md) にあります。いま開いて練習できるのは4ステージです。

| コース | ページ | 内容 |
| --- | --- | --- |
| 導入 | [stage-01.html](stage-01.html) | AIってなに？ 得意と苦手の仕分け |
| B 画面の操作 | [stage-02.html](stage-02.html) | はじめての質問。送る、読む、もう一度聞く、新しいチャット |
| C 頼み方 | [stage-03.html](stage-03.html) | 伝わる頼み方。何を、誰向けに、どんな形で |
| A 個人情報 | [stage-04.html](stage-04.html) | 入れてはいけない情報。仕分けと伏せ字 |

## 開き方

このフォルダで、静的サーバを起動します。

```bash
python3 -m http.server 8741 --bind 127.0.0.1
```

ブラウザで <http://127.0.0.1:8741/> を開きます。

ファイルをダブルクリックして `file://` で開くこともできますが、公開時と同じ動きを確認するときは、上のサーバを使ってください。

### サブパスでも開く

リンクと読み込みは、先頭が `/` の絶対パスにしていません。親フォルダから配信しても動きます。

```bash
cd ..
python3 -m http.server 8741 --bind 127.0.0.1
```

ブラウザでは `http://127.0.0.1:8741/<このフォルダ名>/` を開きます。

## 進捗

できたステージは、そのブラウザの `localStorage`（キー `ai-renshucho-progress-v1`）に残ります。再読み込みしてもスタンプは残ります。

消すときは、マップの「進捗をリセット」を押し、続いて「スタンプを消す」を押します。サーバには送っていません。

## GitHub Pages で公開する

このリポジトリの公開と、Pages の設定は、人があとで行います。ビルドは不要です。Actions のワークフローは用意していません。ブランチのファイルを、そのまま出せます。

1. リポジトリを GitHub に公開する。
2. リポジトリの **Settings** → **Pages** を開く。
3. **Build and deployment** の Source を **Deploy from a branch** にする。
4. Branch を **main**、Folder を **/ (root)** にして **Save** する。
5. 数分後、<https://enochan.github.io/genai-renshucho/practice/> で開く。

このリポジトリでは、練習帖は `practice/` にあります。ルートの `index.html` は相対パスで `practice/` へ移動します。リンクと読み込みは先頭が `/` の絶対パスにしていないので、`https://enochan.github.io/genai-renshucho/` の下でも開きます。

カスタムドメインや、別ブランチからの公開は、この説明の範囲外です。

## 構成

```
index.html          マップ（導入 / A / B / C）
stage-01.html       導入  AIってなに？
stage-02.html       B     はじめての質問
stage-03.html       C     伝わる頼み方
stage-04.html       A     入れてはいけない情報
css/style.css
js/supporter.js   支援者メモの開閉
js/progress.js      進捗の保存とリセット
js/map.js           マップのスタンプ
js/ui.js            仕分け、クイズ、疑似チャット、本物へのリンク
js/stage.js         ステップの進行
js/stage-01.js … stage-04.js
PLAN.md
tests/demo.spec.js  表示用ではなく、開発時の自動テスト
```

「これから」とマップに出ている項目は、PLAN.md の未実装ステージです。ページはありません。

## 自動テスト

サイトを見るだけなら、Node.js も Playwright も不要です。

検証するときは、このフォルダで次を実行します。テストは、親ディレクトリからサブパス `/practice/` で配った状態を見ます。

```bash
npm install
npx playwright install chromium
npm test
```

確認していることは、各ステージを最後まで進めるとマップにスタンプが付くこと、再読み込み後も残ること、リセットで消えること、ステージ2をキーボードだけで終えられること、外部へのリクエストがないこと、幅390pxで横にはみ出さないこと、axe-core の重大な問題が0件であることです。

## 入れていないもの

認証、サーバ、外部API、アクセス解析、課金、デプロイ用のワークフローは、入れていません。
