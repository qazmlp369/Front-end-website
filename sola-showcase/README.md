# SOLA Atelier — Architectural Digital Gallery

*SOLA · 素境 — 现代建筑极简主义概念数字展厅（中英双语版）*

> **Live Demo**: https://sola-atelier-2026.netlify.app
>
> A zero-dependency interactive concept gallery crafted with architectural minimalism, Swiss international grid discipline, dual curated lighting atmospheres, and seamless English / Simplified Chinese localization.

## Design & Interactive Highlights

- **Dual Curated Atmospheres**: Built-in **Warm Alabaster** (light architectural plaster) and **Obsidian Quiet** (low-glare nocturnal gallery) themes with smooth real-time transitions across DOM and Canvas.
- **Bilingual Localization (EN / 中文)**: Self-contained `js/i18n.js` supporting `?lang=en|zh` query override, `localStorage('archive-lang')` persistence, and automatic browser language detection (defaulting to English for non-Chinese locales), with instant zero-reload updates across all static copy, telemetry labels, custom cursor tags, drawers, and toasts.
- **Luminous Optical Field Canvas**: Native HTML5 Canvas rendering caustic glows, parametric architectural ribbons, magnetic pointer attraction, click ripples, and live optical telemetry (`AXIS X / Y / LUMINANCE`).
- **Material & Light Lab**: Three bespoke still-life material studies (**Travertine Plaster**, **Brushed Titanium**, **Fluted Glass**) featuring real-time incident exposure control and one-click curated HEX swatch copy.
- **Day-to-Dusk Architectural Comparator**: Pixel-aligned morning vs. evening gallery split viewer with pointer/touch dragging, lighting balance presets, and keyboard arrow navigation.
- **Bento Curated Archive & Slide-Over Dossier**: Pointer-tracking spotlight cards paired with a frosted-glass curatorial drawer ready to be swapped with real product stories.
- **Zero-Dependency Static Architecture**: Pure `HTML5 + CSS3 + ES6 Modules` with no bundler or build step required.

## Local Preview

```bash
node server.mjs
```

Open `http://127.0.0.1:4173` in your browser (append `?lang=en` or `?lang=zh` to test explicit language selection).

## Static Deployment

Deploy directly from Git to **Netlify**, **GitHub Pages**, **Cloudflare Pages**, or **Vercel** with no build command and publish directory set to `sola-showcase`.

---

**中文简介**：SOLA · 素境是一座纯静态、零依赖的现代建筑极简概念数字展厅，内置「温石宣纸 / 曜石微光」昼夜双高定主题、Canvas 实时光学力场、材质与光感实验室、昼夜光影对比视窗、Bento 策展档案抽屉以及完整中英双语实时切换体验。
