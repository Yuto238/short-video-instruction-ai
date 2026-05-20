# ショート動画制作指示書AI

[![GitHub Pages](https://img.shields.io/badge/deploy-GitHub%20Pages-blue)](https://pages.github.com/)

> **試作版 / Prototype**  
> ショート動画広告の台本・撮影指示・編集指示・参考画像プロンプトを、2秒刻みのシーン表として整理できるブラウザ完結型のWebアプリです。

---

## 概要

企画情報を入力するだけで、30秒ショート動画の制作指示書を自動生成します。  
APIキーは不要。入力内容はブラウザ上のみで処理され、外部サーバーには一切送信されません。

**対象ユーザー：**
- SNS動画広告を制作する動画ディレクター・編集者
- 採用動画・店舗PR動画を制作したい企業担当者
- SNS運用代行業者

---

## 主な機能

- 2秒刻みのシーン表を自動生成
- シーンごとのセリフ・撮影指示・編集指示を出力
- 効果音指示・強調箇所・テロップ処理・色味を分けて整理
- scene.type 別のSVG絵コンテ参考画像を自動生成
- 各シーンの画像生成AIプロンプト（imagePrompt / negativePrompt / compositionNote）を出力
- Markdownコピー・.md保存
- 絵コンテ用JSONエクスポート
- 原稿作成・撮影・編集の3種チェックリスト出力

---

## 使い方

1. [公開URL]にアクセス（またはローカルで `index.html` を開く）
2. 左側のフォームに企画情報を入力する
3. 「指示書を生成する」をクリック
4. 生成された制作指示書を確認
5. Markdownをコピーまたは `.md` ファイルとして保存

---

## ファイル構成

```text
short-video-instruction-ai/
├── index.html      アプリ本体
├── style.css       デザイン
├── app.js          生成ロジック
└── README.md       このファイル
```

---

## 公開方法

### GitHub Pages で公開する（推奨・無料）

1. GitHub にログインし、新しいリポジトリを作成する  
   （例：`short-video-direction-ai`、Public に設定）
2. 以下のコマンドでアップロードする

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/ユーザー名/リポジトリ名.git
git push -u origin main
```

3. GitHub のリポジトリページで **Settings → Pages** を開く
4. Branch を `main`、フォルダを `/ (root)` に設定して **Save**
5. 数分後に `https://ユーザー名.github.io/リポジトリ名/` で公開される

---

### Netlify で公開する

1. [Netlify](https://netlify.com) にログイン
2. **Add new site → Import an existing project**
3. GitHub リポジトリを選択
4. Build command：**空欄のまま**
5. Publish directory：**`.`（ドット1つ）**
6. **Deploy** をクリック

---

### Vercel で公開する

1. [Vercel](https://vercel.com) にログイン
2. **Add New Project** → GitHub リポジトリを選択
3. Framework Preset：**Other**
4. Build command：**空欄のまま**
5. Output directory：**空欄のまま**
6. **Deploy** をクリック

---

## 公開前チェックリスト

- [ ] `index.html` をブラウザで開いて動作確認できる
- [ ] フォーム入力後に指示書が生成される
- [ ] スマホ表示で崩れない
- [ ] Markdown コピーが動く
- [ ] Markdown .md 保存が動く
- [ ] 不要な `console.log` がない
- [ ] APIキーや個人情報がコード内にない
- [ ] 注意書き（試作版・ブラウザ完結など）が表示されている
- [ ] OGP設定が `<head>` 内に入っている

---

## セキュリティ上の注意

| 項目 | 説明 |
|------|------|
| APIキー | OpenAI等のAPIキーをapp.jsやindex.htmlに書かないこと |
| 画像生成API | APIを使う場合はバックエンドサーバーが必要 |
| 画像アップロード | 外部保存する場合は利用規約・プライバシーポリシーが必要 |
| 現バージョン | ブラウザ内のみで処理。外部送信なし |

---

## 注意事項

- **本アプリは試作版です。**生成結果は必ず人間が確認してください。
- 広告表現・薬機法・景品表示法・著作権の最終確認は利用者側で行ってください。
- 入力内容はブラウザ上のみで処理され、外部サーバーには送信されません。

---

## 今後の拡張案

- OpenAI API 連携による高精度な自動生成
- PDF出力・印刷用レイアウト
- 案件ごとの保存機能（LocalStorage / DB）
- 業種別テンプレート
- ログイン・チーム共有
- 管理画面
- Stripe 月額課金

---

## おすすめの公開方法

| 観点 | おすすめ |
|------|----------|
| 一番簡単に公開したい | **GitHub Pages**（無料・設定最小） |
| 今後SaaS化したい | **Vercel**（Next.js連携が容易） |
| 独自ドメインを設定したい | **Netlify** または Vercel（どちらも無料プランで対応） |
| 初心者向け | **GitHub Pages** → **Netlify** の順に試すのがおすすめ |

```text
ライト：月額2,980円
スタンダード：月額5,980円
プロ：月額9,800円
```

月30万円を狙う場合：

```text
5,980円 × 50人 = 299,000円
9,800円 × 31人 = 303,800円
```
