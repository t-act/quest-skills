#!/usr/bin/env node
// Markdown を QUEST テンプレート書式の .pptx に変換する。
//
//   node scripts/md2pptx.mjs <input.md> [output.pptx]
//
// 変換ルール (詳細は SKILL.md / README.md):
//   # 見出し          -> 表紙 (最初の 1 つ)。直後の段落/引用が副題になる。
//   ## 見出し         -> 本文スライド (新規)
//   ### 見出し以下     -> スライド内の太字小見出し
//   - / * 箇条書き     -> 箇条書き (ネストでインデント階層)
//   1. 番号付き        -> 箇条書き (番号付き)
//   | 表 |            -> 表 (ヘッダ行は赤背景・白文字)
//   段落テキスト        -> 本文テキスト
//   ---               -> 強制スライド区切り
import fs from "fs";
import path from "path";
import { marked } from "marked";
import {
  createPres, addCoverSlide, addContentSlide,
  COLOR, FONT, BODY, BULLET_CODE,
} from "./quest-theme.mjs";

// ---- 引数 ------------------------------------------------------------------
const input = process.argv[2];
if (!input) {
  console.error("使い方: node scripts/md2pptx.mjs <input.md> [output.pptx]");
  process.exit(1);
}
const output = process.argv[3] || input.replace(/\.md$/i, "") + ".pptx";
const md = fs.readFileSync(input, "utf8");

// ---- インライン Markdown を素のテキストに ---------------------------------
function plain(s) {
  return String(s)
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .trim();
}

// ---- list トークンを {text, level, ordered} の配列へ平坦化 ------------------
function flattenList(listToken, level, out) {
  for (const item of listToken.items) {
    let line = "";
    const nested = [];
    for (const t of item.tokens || []) {
      if (t.type === "text") line += t.text;
      else if (t.type === "list") nested.push(t);
      else if (t.raw) line += t.raw;
    }
    out.push({ text: plain(line), level, ordered: !!listToken.ordered });
    for (const n of nested) flattenList(n, level + 1, out);
  }
}

// ---- Markdown -> スライドモデル --------------------------------------------
const tokens = marked.lexer(md);
const slides = []; // {kind:'cover'|'content', title, subtitle:[], blocks:[]}
let cover = null;
let current = null;
let collectingSubtitle = false;

function startContent(title) {
  collectingSubtitle = false;
  current = { kind: "content", title: title || "", blocks: [] };
  slides.push(current);
}

for (const tok of tokens) {
  if (tok.type === "heading") {
    if (tok.depth === 1 && !cover) {
      cover = { kind: "cover", title: plain(tok.text), subtitle: [] };
      slides.push(cover);
      collectingSubtitle = true;
      current = null;
    } else if (tok.depth <= 2) {
      startContent(plain(tok.text));
    } else {
      // ### 以下はスライド内の小見出し
      if (!current) startContent("");
      current.blocks.push({ type: "subhead", text: plain(tok.text) });
    }
    continue;
  }

  if (collectingSubtitle && (tok.type === "paragraph" || tok.type === "blockquote")) {
    cover.subtitle.push(plain(tok.text || (tok.tokens || []).map((t) => t.text).join(" ")));
    continue;
  }

  if (tok.type === "hr") {
    startContent("");
    continue;
  }

  if (!current) startContent(""); // 見出しの無いコンテンツ用フォールバック

  if (tok.type === "list") {
    const items = [];
    flattenList(tok, 0, items);
    current.blocks.push({ type: "bullets", items });
  } else if (tok.type === "paragraph") {
    current.blocks.push({ type: "text", text: plain(tok.text) });
  } else if (tok.type === "table") {
    const header = tok.header.map((c) => plain(c.text));
    const rows = tok.rows.map((r) => r.map((c) => plain(c.text)));
    current.blocks.push({ type: "table", header, rows });
  } else if (tok.type === "code") {
    current.blocks.push({ type: "code", text: tok.text });
  }
}

// ---- レンダリング ----------------------------------------------------------
const pres = createPres();

function renderTextBlocks(slide, blocks, yStart, hAvail) {
  // bullets / text / subhead / code をまとめて 1 つのテキストボックスに描画
  const runs = [];
  for (const b of blocks) {
    if (b.type === "bullets") {
      for (const it of b.items) {
        runs.push({
          text: it.text,
          options: {
            bullet: it.ordered ? { type: "number" } : { code: BULLET_CODE[Math.min(it.level, BULLET_CODE.length - 1)] },
            indentLevel: it.level,
            fontSize: it.level === 0 ? 20 : 18,
            paraSpaceAfter: 6,
            breakLine: true,
          },
        });
      }
    } else if (b.type === "subhead") {
      runs.push({ text: b.text, options: { bold: true, fontSize: 22, color: COLOR.red, paraSpaceBefore: 8, paraSpaceAfter: 4, breakLine: true } });
    } else if (b.type === "text") {
      runs.push({ text: b.text, options: { fontSize: 20, paraSpaceAfter: 8, breakLine: true } });
    } else if (b.type === "code") {
      runs.push({ text: b.text, options: { fontFace: "Consolas", fontSize: 14, color: "333333", paraSpaceAfter: 8, breakLine: true } });
    }
  }
  if (!runs.length) return yStart;
  slide.addText(runs, {
    x: BODY.x, y: yStart, w: BODY.w, h: hAvail,
    fontFace: FONT.head, color: COLOR.black, valign: "top", lineSpacingMultiple: 1.15,
  });
  return yStart + hAvail;
}

function renderTable(slide, block, y) {
  const headRow = block.header.map((t) => ({
    text: t, options: { bold: true, color: COLOR.white, fill: { color: COLOR.red }, align: "center" },
  }));
  const bodyRows = block.rows.map((r) => r.map((c) => ({ text: c })));
  const rowH = 0.5;
  slide.addTable([headRow, ...bodyRows], {
    x: BODY.x, y, w: BODY.w,
    fontFace: FONT.head, fontSize: 16, color: COLOR.black,
    border: { type: "solid", color: COLOR.tableBorder, pt: 1 },
    align: "left", valign: "middle", rowH,
  });
  return y + rowH * (bodyRows.length + 1) + 0.15;
}

for (const s of slides) {
  if (s.kind === "cover") {
    addCoverSlide(pres, s.title, s.subtitle.filter(Boolean));
    continue;
  }
  const slide = addContentSlide(pres, s.title);
  const tables = s.blocks.filter((b) => b.type === "table");
  const textBlocks = s.blocks.filter((b) => b.type !== "table");
  let y = BODY.y;
  if (textBlocks.length) {
    // 表がある場合はテキストに概算高さを割り当て、無ければ本体全体を使う
    let h = BODY.h;
    if (tables.length) {
      const lines = textBlocks.reduce((n, b) => n + (b.type === "bullets" ? b.items.length : 1), 0);
      h = Math.min(BODY.h, Math.max(0.5, lines * 0.42));
    }
    y = renderTextBlocks(slide, textBlocks, y, h) + 0.15;
  }
  for (const tbl of tables) {
    if (y > BODY.bottom - 0.5) break;
    y = renderTable(slide, tbl, y);
  }
}

await pres.writeFile({ fileName: output });
console.log(`生成完了: ${path.resolve(output)} (${slides.length} スライド)`);
