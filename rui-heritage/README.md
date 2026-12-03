# RÙI · Auspicious Visions — Interactive Chinese Animation Cinema

> **瑞象 · RÙI — 2D 唯美国漫电影互动影院**  
> Live Demo: [https://rui-heritage-2026.netlify.app](https://rui-heritage-2026.netlify.app)

An interactive widescreen 2D Chinese animation cinema paying tribute to *I Am What I Am* (*雄狮少年*), *Big Fish & Begonia* (*大鱼海棠*), *Chang An* (*长安三万里*), and *White Snake* (*白蛇：缘起*). Built with zero dependencies, pure Canvas 2D physics, Web Audio percussion synthesis, palace double-door transitions, and full English / Chinese (`?lang=en` / `?lang=zh`) bilingual adaptation.

## Five Interactive Acts

1. **Act I · The Lion Dance (`雄狮逐日`)** — Southern high-pole lion dance at sunset. Press and hold to charge an Eastern radial drum crest with dolly zoom; release for dawn god-rays, impact shake, crimson petals, and a hanging fortune scroll.
2. **Act II · Sichuan Opera (`蜀韵变脸`)** — Pixel-aligned, single-camera Sichuan *Bian Lian* face-changing across three hand-painted masks (**Crimson Loyalty → Azure Mystic → Ivory Gold**). Drag horizontally across the frame to physically unveil the next mask with a glowing golden fan blade and live `clip-path` wipe.
3. **Act III · Koi & Begonia (`红棠游鲤`)** — Twin articulated luminous spirit koi swim toward your pointer across crimson begonia mirror waters; press and hold to summon a glowing Taiji vortex.
4. **Act IV · Dunhuang Sky (`飞天流霞`)** — Tang dynasty celestial murals where sweeping across the clouds weaves translucent, gold-edged Dunhuang silk ribbons floating on the wind.
5. **Act V · Lantern Night (`长安上元`)** — Tang festival bridge over glowing water. Inscribe a custom wish (supporting both horizontal Latin lettering and vertical Chinese calligraphy) to release a sky lantern, or tap the night sky to launch aerial fireworks with real-time water reflections.

## Bilingual & Cinema Highlights

- **Cross-site Language Protocol**: Detects `?lang=en|zh` → `localStorage('archive-lang')` → `navigator.language` (defaults to English for non-`zh` locales) and switches seamlessly without reload via the minimal header toggle (`EN` / `中文`).
- **Adaptive Festival Typography**: Preserves vertical calligraphy lockups in Chinese mode while transforming titles, fortune plaques, and sky lantern inscriptions into horizontal Cinzel & Cormorant Garamond widescreen typography in English mode—retaining only the signature crimson seal chop 「瑞」 as a curated Eastern cinema motif.
- **Zero-Dependency Audio & Physics**: Real-time Web Audio drum/gong/chime/firework synthesis (`js/sound.js`) paired with a 60fps Canvas 2D particle & skeletal koi engine (`js/effects.js`).

---

**中文简介**：致敬经典东方国漫的纯静态零依赖互动电影展厅，融合故宫红釉双开宫门流金转场、磁吸流体手势光标、长按蓄力破晓击鼓、实时水袖拖拽揭面川剧变脸、双骨骼发光灵鲤、凌空织绫与题愿放灯烟火，并支持零刷新中英双语实时切换。
