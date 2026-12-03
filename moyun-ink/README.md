# MÒYÙN (墨韵) — Contemporary Ink & Xuan Paper Interactive Gallery

> **Live Demo**: https://moyun-ink-2026.netlify.app
>
> A zero-dependency, contemporary Eastern ink gallery experience featuring **Day · Xuan Paper** & **Night · Pine Soot** dual modes, native English/Chinese bilingual support (`?lang=en` / `?lang=zh`), and five original poetic interactions.
>
> *当代新中式宣纸水墨交互诗境（零依赖纯静态前端，支持中英双语即时切换与昼夜宣墨双境）。*

## Five Core Interactive Experiences

- **Interactive Xuan Paper Ink Canvas**: Velocity-sensitive brush wash with organic ink bloom and dry flying-white (*feibai*) strokes; click anywhere to drop ink and switch among Pine Soot, Celadon, Azurite, and Cinnabar pigments.
- **Four Seasons Parallax Ink Scroll**: Five layered mountain washes with pointer depth parallax, seamlessly morphing across Spring mist, Summer fireflies, Autumn maple leaves, and Winter snow with bilingual seasonal verses.
- **Digital Cinnabar Seal Carving Studio**: Carve bespoke seals from 1–4 Chinese characters or Latin initials in real time; toggle Relief (Red) / Intaglio (White) and Square / Oval frames, tune stone weathering, stamp freely on the Xuan sheet, and export 512×512 transparent PNG seals.
- **Kinetic Bamboo Folding Fan**: Eleven articulated bamboo ribs unfold and fold with smooth damping, switching across three calligraphic fan motifs with paired poetic translations.
- **Pentatonic Guqin Strings**: Five silk strings tuned to the classical five-tone scale (*Gong · C, Shang · D, Jue · E, Zhi · G, Yu · A*). Glide across or tap any string for physically damped string vibration, ink ripples, and Web Audio guqin harmonics.

## Bilingual Support (EN / 中文)

- Auto-detects language via `?lang=en` / `?lang=zh` → `localStorage('archive-lang')` → browser locale (defaults to English for all non-Chinese locales).
- Instant in-place switching via the top navigation toggle without page reloads, including live canvas labels, seal studio counters, seasonal poems, fan captions, and audio string readouts.
