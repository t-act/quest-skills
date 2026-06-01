# pptx-quest

Markdown → PowerPoint (`.pptx`) generator styled with the **QUEST / Advanced
Fusion Research Center** template (4:3, red header band, QUEST logo, page
numbers). Built on [pptxgenjs](https://gitbrent.github.io/PptxGenJS/) and
[marked](https://marked.js.org/).

このリポジトリは Claude Code の **スキル** としても、単体の **CLI** としても使えます。

## Quick start

```bash
npm install
node scripts/md2pptx.mjs examples/sample.md
# -> examples/sample.pptx
```

Or after `npm link` / global install:

```bash
md2pptx-quest input.md output.pptx
```

## Markdown conventions

| Markdown | Result |
|---|---|
| `# Title` | Cover slide (first one only); following paragraph(s) become the subtitle |
| `## Heading` | New content slide |
| `### Heading` (and deeper) | Bold red sub-heading inside the slide |
| `- ` / `* ` | Bullet list (nesting → indent levels: •→–→▪) |
| `1. ` | Numbered list |
| `\| table \|` | Table (header row: red fill, white text) |
| paragraph | Body text |
| `---` | Force a new (untitled) slide |

See [`examples/sample.md`](examples/sample.md) for a full example.

## Design spec (measured from `templete_QUEST_normal.potx`)

- Size: **4:3 (10 × 7.5 in)**
- Colors: red `#E52B27`, orange `#FFC000`, subtitle `#44546A`
- Fonts: headings/body **Meiryo**, logo text **Rockwell** (italic)
- **Cover**: centered red title (drop shadow) + subtitle, QUEST globe logo at
  left, red banner top-right, red rule at the bottom
- **Content**: red→orange gradient header band with white title, white slide
  number top-right, red rule + QUEST logo + center name at the bottom

## Customizing

- `scripts/quest-theme.mjs` — colors, fonts, placeholder geometry, master
  definitions, cover/content slide helpers.
- `scripts/md2pptx.mjs` — Markdown parsing and block stacking on content slides.
- `scripts/generate_assets.py` — regenerate the gradient band / banner PNGs
  (requires `pip install pillow`). Pre-generated PNGs are shipped in `assets/`.

## Notes

- `Meiryo` / `Rockwell` are substituted on systems that lack them.
- The header band, banner, and logos are embedded as images, so the visual
  result is consistent across machines.

## License

MIT — see [LICENSE](LICENSE). The QUEST globe / wordmark logos in `assets/`
(`quest_globe.png`, `quest_logo.png`) are extracted from the original template
and remain the property of their respective owner; replace them with your own
assets before redistribution if needed.
