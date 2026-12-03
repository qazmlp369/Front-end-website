# Front-End Website · Multi-Style Interactive Showcase Archive

<p align="left">
  <strong>English</strong> | <a href="./README.zh-CN.md">简体中文</a>
</p>

A curated, zero-dependency static **multi-site frontend showcase container** featuring **6 distinct interactive web experiences** — from architectural minimalism and cozy pixel art to Apple-style liquid glass, contemporary Chinese ink art, Swiss kinetic typography, and 2D Chinese animated cinema.

- **Unified Live Archive (All 6 Sites + Hub)**: https://frontend-archive-2026.netlify.app
- **Direct English Entry**: https://frontend-archive-2026.netlify.app/?lang=en
- **Source Repository**: https://github.com/qazmlp369/Front-end-website

> Every page in this archive supports **automatic browser language detection** (English for international visitors, Chinese for `zh-*` locales), **one-click `EN / 中文` switching**, shared cross-site language memory (`localStorage`), and direct `?lang=en` / `?lang=zh` links.

---

## Included Showcase Sites

| No. | Site | Aesthetic & Core Interactions | Directory | Standalone Live URL |
| :--- | :--- | :--- | :--- | :--- |
| `01` | **SOLA** | Architectural Minimalist Gallery · Warm Alabaster / Obsidian dual themes, interactive caustic light canvas, material light lab, day/night architectural slider, Bento curation drawer | [`sola-showcase/`](./sola-showcase/) | https://sola-atelier-2026.netlify.app |
| `02` | **PIXEL ATELIER** | Cozy Modern Pixel Playground · Sunny / Midnight / Handheld 3-cartridge palettes, interactive pixel rooftop, 16×16 sprite editor synced to hero pets, Hi-Bit gallery with JRPG plaques, Web Audio 8-bit music box | [`pixel-atelier/`](./pixel-atelier/) | https://pixel-atelier-2026.netlify.app |
| `03` | **LUMA** | Apple Liquid Glass & Spatial UI · Deep space black × ceramic white cadence, real-time iridescent glass orb, scroll-synced kinetic typography, visionOS 3D layer breakdown, 4-act light theater & spring micro-interactions | [`luma-space/`](./luma-space/) | https://luma-space-2026.netlify.app |
| `04` | **MÒYÙN (墨韵)** | Contemporary Chinese Ink & Paper · Xuan paper day / pine-soot night modes, live ink-wash brush canvas, 4-season parallax scroll, digital cinnabar seal carving with PNG export, folding bamboo fan & pentatonic guqin strings | [`moyun-ink/`](./moyun-ink/) | https://moyun-ink-2026.netlify.app |
| `05` | **KINETA** | Neo-Swiss Kinetic Graphic Museum · 100vh 5-act horizontal accordion, elastic spring lattice, customizable kinetic typography, op-art moiré interferometer, 3D mechanical split-flap wall & 3-color Risograph studio with PNG export | [`kineta-studio/`](./kineta-studio/) | https://kineta-studio-2026.netlify.app |
| `06` | **RÙI (瑞象)** | 2D Chinese Animated Cinema · Palace-red double doors transition, hold-to-charge lion dance drum, drag-to-reveal 3-mask Sichuan opera face-changing, Begonia twin koi, freehand Dunhuang silk ribbons & Chang'an sky lanterns | [`rui-heritage/`](./rui-heritage/) | https://rui-heritage-2026.netlify.app |

---

## Repository Structure

```text
Front-end-website/
├── index.html          # Unified archive hub (bilingual EN/ZH, category filters, light/dark themes)
├── server.mjs          # Zero-dependency local preview server (handles subdirectory trailing slashes)
├── netlify.toml        # Static deployment configuration
├── README.md           # English documentation (default)
├── README.zh-CN.md     # Chinese documentation
├── sola-showcase/      # Site 01: SOLA
├── pixel-atelier/      # Site 02: PIXEL ATELIER
├── luma-space/         # Site 03: LUMA
├── moyun-ink/          # Site 04: MÒYÙN
├── kineta-studio/      # Site 05: KINETA
└── rui-heritage/       # Site 06: RÙI
```

---

## Run Locally

Zero build step required — Node.js alone launches the entire archive:

```bash
node server.mjs
```

Open http://127.0.0.1:4175 to browse the unified hub, or visit any site directly:
- Archive Hub: http://127.0.0.1:4175/
- SOLA: http://127.0.0.1:4175/sola-showcase/
- PIXEL ATELIER: http://127.0.0.1:4175/pixel-atelier/
- LUMA: http://127.0.0.1:4175/luma-space/
- MÒYÙN: http://127.0.0.1:4175/moyun-ink/
- KINETA: http://127.0.0.1:4175/kineta-studio/
- RÙI: http://127.0.0.1:4175/rui-heritage/

---

## Adding a New Site

1. Create a new kebab-case directory at the repository root (e.g. `my-next-site/`) using relative asset paths (`./css/...`, `./js/...`, `./assets/...`).
2. Register its bilingual metadata inside the `SITES` array in `index.html`.
3. Commit and push to `main`:

```bash
git add . && git commit -m "feat: add new site" && git push origin main
```
