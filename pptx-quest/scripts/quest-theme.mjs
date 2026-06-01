// QUEST テンプレート (templete_QUEST_normal.potx) の書式定義。
// references/templete_QUEST_normal.potx から実測した値をそのまま定数化している。
import pptxgen from "pptxgenjs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ASSETS = path.join(__dirname, "..", "assets");

// ---- ブランド定数 ----------------------------------------------------------
export const COLOR = {
  red: "E52B27", // ブランドレッド (#E52B27)
  orange: "FFC000", // accent4
  subtitle: "44546A", // tx2 副題色
  white: "FFFFFF",
  black: "000000",
  tableBorder: "D9D9D9",
};

export const FONT = {
  head: "Meiryo", // 見出し・本文 和文
  logo: "Rockwell", // 欧文ロゴ (斜体)
};

export const FOOTER_TXT = "Advanced Fusion Research Center";

// 本文の本体領域 (master の body プレースホルダ実測値)
export const BODY = { x: 0.688, y: 1.997, w: 8.625, h: 4.759, bottom: 6.756 };

// 箇条書きのインデント階層に応じた行頭記号
export const BULLET_CODE = ["2022", "2013", "25AA", "25AB"]; // • – ▪ ▫

/**
 * QUEST テンプレートのマスター 2 種 (表紙 / 本文) を定義した
 * pptxgen インスタンスを生成して返す。
 */
export function createPres() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_4x3"; // 10 x 7.5 inch (4:3)
  pres.author = "QUEST";
  pres.company = FOOTER_TXT;

  // ===== 表紙マスター =======================================================
  pres.defineSlideMaster({
    title: "TITLE",
    background: { color: COLOR.white },
    objects: [
      { image: { x: 0.404, y: 1.674, w: 2.5, h: 2.289, path: path.join(ASSETS, "quest_globe.png") } },
      { image: { x: 5.569, y: 0.002, w: 4.431, h: 0.488, path: path.join(ASSETS, "title_banner.png") } },
      {
        text: {
          text: FOOTER_TXT,
          options: {
            x: 5.569, y: 0.036, w: 4.431, h: 0.372,
            align: "center", valign: "middle",
            fontFace: FONT.logo, italic: true, fontSize: 18, color: COLOR.white,
          },
        },
      },
      { line: { x: 0.303, y: 7.237, w: 9.394, h: 0, line: { color: COLOR.red, width: 4.5 } } },
    ],
  });

  // ===== 本文マスター =======================================================
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: COLOR.white },
    objects: [
      { image: { x: 0, y: 0, w: 10, h: 0.833, path: path.join(ASSETS, "header_band.png") } },
      { line: { x: 0.303, y: 7.237, w: 9.394, h: 0, line: { color: COLOR.red, width: 4.5 } } },
      { image: { x: 0.688, y: 6.861, w: 2.128, h: 0.58, path: path.join(ASSETS, "quest_logo.png") } },
      {
        text: {
          text: FOOTER_TXT,
          options: {
            x: 6.572, y: 7.117, w: 2.74, h: 0.271,
            align: "center", valign: "middle",
            fontFace: FONT.logo, italic: true, fontSize: 12, color: COLOR.red,
          },
        },
      },
    ],
    slideNumber: { x: 9.008, y: 0.112, w: 0.803, h: 0.399, align: "center", fontFace: FONT.head, fontSize: 20, color: COLOR.white },
  });

  return pres;
}

/** 表紙スライドを追加する。 */
export function addCoverSlide(pres, title, subtitleLines = []) {
  const slide = pres.addSlide({ masterName: "TITLE" });
  slide.addText(title, {
    x: 1.0, y: 1.875, w: 8.0, h: 2.611,
    align: "center", valign: "bottom",
    fontFace: FONT.head, fontSize: 40, color: COLOR.red,
    shadow: { type: "outer", color: COLOR.black, opacity: 0.43, blur: 3, offset: 3, angle: 45 },
  });
  if (subtitleLines.length) {
    slide.addText(
      subtitleLines.map((t, i) => ({ text: t, options: { breakLine: i < subtitleLines.length - 1 } })),
      { x: 1.0, y: 4.78, w: 8.0, h: 1.811, align: "center", valign: "top", fontFace: FONT.head, fontSize: 24, color: COLOR.subtitle }
    );
  }
  return slide;
}

/** 本文スライドを追加し、赤帯の上にタイトルを置く。 */
export function addContentSlide(pres, title) {
  const slide = pres.addSlide({ masterName: "CONTENT" });
  if (title) {
    slide.addText(title, {
      x: 0.3, y: 0, w: 8.3, h: 0.833,
      align: "left", valign: "middle",
      fontFace: FONT.head, fontSize: 28, color: COLOR.white,
    });
  }
  return slide;
}
