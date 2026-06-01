"""
装飾画像 (赤→橙グラデのヘッダ帯 / 表紙右上の赤バナー) を再生成する。

assets/header_band.png と assets/title_banner.png は同梱済みなので通常は実行不要。
色や形状を変えたい場合のみ実行する:  python3 scripts/generate_assets.py
要 Pillow:  pip install pillow
"""
import os
from PIL import Image, ImageDraw

ASSETS = os.path.join(os.path.dirname(__file__), "..", "assets")
os.makedirs(ASSETS, exist_ok=True)

RED = (0xE5, 0x2B, 0x27)      # #E52B27
ORANGE = (0xFF, 0xC0, 0x00)   # #FFC000 (accent4)


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def make_header_band(path, w=2400, h=200):
    """本文ヘッダ帯: 0〜77%赤、77%〜100%で赤→橙。右下角を高さ50%ぶん切り取る。"""
    grad = Image.new("RGB", (w, h), RED)
    px = grad.load()
    for x in range(w):
        t = x / (w - 1)
        c = RED if t <= 0.77 else lerp(RED, ORANGE, (t - 0.77) / 0.23)
        for y in range(h):
            px[x, y] = c
    s = int(h * 0.5)
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon([(0, 0), (w, 0), (w, h - s), (w - s, h), (0, h)], fill=255)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.paste(grad, (0, 0), mask)
    out.save(path)


def make_title_banner(path, w=1200, h=140):
    """表紙右上バナー: 単色赤。左下角を切り取る。"""
    s = int(h * 0.5)
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon([(0, 0), (w, 0), (w, h), (s, h), (0, h - s)], fill=255)
    fill = Image.new("RGB", (w, h), RED)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.paste(fill, (0, 0), mask)
    out.save(path)


if __name__ == "__main__":
    make_header_band(os.path.join(ASSETS, "header_band.png"))
    make_title_banner(os.path.join(ASSETS, "title_banner.png"))
    print("regenerated:", sorted(os.listdir(ASSETS)))
