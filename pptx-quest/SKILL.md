---
name: pptx-quest
description: Convert a Markdown file into a PowerPoint (.pptx) deck styled with the QUEST / Advanced Fusion Research Center template (4:3, red header band, QUEST logo, page numbers). Use when the user wants to turn Markdown notes into QUEST-formatted slides, generate a QUEST .pptx, or asks for "md to pptx" with the QUEST template.
---

# pptx-quest

Markdown を QUEST テンプレート (`templete_QUEST_normal.potx`) の書式に沿った
`.pptx` に変換するスキル。表紙・本文の 2 レイアウトを pptxgenjs で再現している。

## いつ使うか

- ユーザーが Markdown を QUEST 書式のスライドにしたいとき
- 「md を pptx に」「QUEST テンプレートで資料作成」などの依頼

## セットアップ (初回のみ)

このスキルディレクトリで Node 依存をインストールする:

```bash
cd <skill-dir> && npm install
```

`assets/header_band.png` と `assets/title_banner.png` は同梱済みなので
通常 Python/Pillow は不要。色や形を変えたいときだけ
`python3 scripts/generate_assets.py` (要 `pip install pillow`) で再生成する。

## 使い方

```bash
node scripts/md2pptx.mjs <input.md> [output.pptx]
```

- `output.pptx` を省略すると入力と同じ場所に同名で出力する。
- 例: `node scripts/md2pptx.mjs examples/sample.md`

## Markdown → スライドの変換ルール

| Markdown | 変換結果 |
|---|---|
| `# 見出し` | **表紙**（最初の 1 つだけ）。直後の段落/引用が副題になる |
| `## 見出し` | **本文スライド**（新規） |
| `### 見出し` 以下 | スライド内の太字小見出し（赤） |
| `- ` / `* ` 箇条書き | 箇条書き。ネストでインデント階層（•→–→▪） |
| `1. ` 番号付き | 番号付き箇条書き |
| `\| 表 \|` | 表（ヘッダ行は赤背景・白文字） |
| 段落テキスト | 本文テキスト |
| `---` | 強制スライド区切り（無題の新規スライド） |

## デザイン仕様（テンプレート実測値）

- サイズ: **4:3 (10 × 7.5 inch)**
- 色: 赤 `#E52B27` / 橙 `#FFC000` / 副題 `#44546A`
- フォント: 見出し・本文 **Meiryo**、欧文ロゴ **Rockwell**（斜体）
- 表紙: 中央赤タイトル（影付き）＋副題、左に QUEST 地球儀ロゴ、右上に赤バナー、下部に赤い太線
- 本文: 上部に赤→橙グラデ帯＋白タイトル、右上にページ番号、下部に赤い太線・左下 QUEST ロゴ・右下に研究所名

## 注意

- `Meiryo` / `Rockwell` が無い環境ではフォント置換が起こる。
- 装飾の帯・バナー・ロゴは画像として埋め込むため見た目の環境差は小さい。
- カスタマイズは `scripts/quest-theme.mjs`（色・位置・マスター定義）と
  `scripts/md2pptx.mjs`（本文の積み上げロジック）を編集する。

## ファイル構成

```
pptx-quest/
├── SKILL.md
├── README.md
├── package.json
├── assets/                 QUEST ロゴ・帯・バナー画像
├── scripts/
│   ├── md2pptx.mjs         変換本体 (CLI)
│   ├── quest-theme.mjs     テンプレート定義 (マスター/色/フォント)
│   └── generate_assets.py  帯・バナー画像の再生成ツール
└── examples/
    └── sample.md           入力サンプル
```
