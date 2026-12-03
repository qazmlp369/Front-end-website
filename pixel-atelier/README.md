# PIXEL ATELIER · Interactive Pixel Playground 199X

*像素工坊 199X — 可玩、可画、可听、可游逛的现代高审美像素风交互游乐场*

> **Live Demo**: https://pixel-atelier-2026.netlify.app
>
> A playable, drawable, and musical modern pixel-art playground crafted with zero-dependency vanilla HTML, CSS, and JavaScript, featuring instant English / Chinese bilingual support.

## Highlights

- **Bilingual i18n HUD (`EN` / `中文`)**: Self-contained zero-dependency language engine supporting `?lang=en|zh`, `localStorage('archive-lang')`, and browser locale detection with live re-rendering across all interactive modules.
- **Three Retro Cartridges**: Switch instantly between **Sunny Cozy**, **Midnight Arcade**, and classic **Pocket DMG** palettes across the entire interface and rooftop canvas.
- **Playable Rooftop Diorama (`320×200`)**: Move and jump via keyboard (`← →` / `A D` / `Space`) or pointer click, bump `[?]` blocks for design notes, gather stardust, toggle day/night sky, and launch pixel fireworks.
- **16×16 Live Pixel Studio**: Paint with Draw, Erase, Eyedropper, Mirror symmetry, Undo history, and 4 one-click sprite presets; summon your custom sprite directly onto the rooftop as a floating companion, or export a razor-sharp `512×512` PNG.
- **Hi-Bit Pixel Art Gallery**: A cohesive triptych of pixel illustrations paired with a retro JRPG typewriter plaque modal and floating heart likes.
- **Pocket 8-bit Music Box**: Native Web Audio `8-step × 5-note` C-major pentatonic sequencer with adjustable BPM, 2 preset chiptune loops, and randomization.
- **Pixel Postbox & Sticker Wall**: Post retro sticky notes persisted locally in `localStorage`.

## Local Preview

```bash
node server.mjs
```

Then open `http://127.0.0.1:4174` (or append `?lang=en` / `?lang=zh` to test bilingual routing directly).
