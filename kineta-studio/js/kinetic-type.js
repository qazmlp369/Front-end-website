/**
 * 幕 02 · KINETIC TYPE（克莱因蓝 · 动力学排印海报）
 * 支持实时输入任意中英文词组，三种高定先锋排印算法：
 * 1. slice (透视弹性字带挤压)
 * 2. wave  (液态高密切片波浪)
 * 3. repel (磁力斥散刚体字阵)
 */
(function () {
  window.KinetaEngines = window.KinetaEngines || {};

  const PRESETS_BY_LANG = {
    zh: [
      'KINETA 动形',
      'SWISS FORM',
      '光学与结构',
      'PURE MOTION',
      '先锋几何 26',
      'NEW POSTER',
    ],
    en: [
      'KINETA FORM',
      'SWISS GRID 26',
      'PURE MOTION',
      'BAUHAUS LAB',
      'OPTIC RHYTHM',
      'NEW POSTER',
    ],
  };

  class KineticTypeEngine {
    constructor(canvas, hudEl, pillarEl) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.hudEl = hudEl;
      this.pillarEl = pillarEl;

      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.active = false;
      this.rafId = null;

      this.presetIdx = 0;
      this.usingPreset = true;
      this.text = this.getPresets()[0];
      this.mode = 'slice'; // slice | wave | repel
      this.inverted = false;
      this.time = 0;

      this.pointer = { x: 0.5, y: 0.5, px: -999, py: -999, smoothX: 0.5, smoothY: 0.5, inside: false };

      // 离屏文字缓存（用于 wave 模式高速切片）
      this.offCanvas = document.createElement('canvas');
      this.offCtx = this.offCanvas.getContext('2d');

      // repel 模式粒子字母表
      this.glyphs = [];

      this.inputEl = document.getElementById('type-input');
      if (this.inputEl) {
        this.inputEl.value = this.text;
      }

      this.bindEvents();
    }

    getLang() {
      return (window.KinetaI18n && window.KinetaI18n.getLang()) || 'en';
    }

    getPresets() {
      return PRESETS_BY_LANG[this.getLang()] || PRESETS_BY_LANG.en;
    }

    isPresetText(str) {
      const normalized = (str || '').trim().toUpperCase();
      if (!normalized) return true;
      return PRESETS_BY_LANG.zh.some((p) => p.toUpperCase() === normalized) ||
        PRESETS_BY_LANG.en.some((p) => p.toUpperCase() === normalized);
    }

    getColors() {
      if (this.inverted) {
        return {
          bg: '#F3F1EC',
          fg: '#0038FF',
          accent: '#FF3B1D',
          dim: 'rgba(0, 56, 255, 0.14)',
        };
      }
      return {
        bg: '#0038FF',
        fg: '#FFFFFF',
        accent: '#D9FF00',
        dim: 'rgba(255, 255, 255, 0.15)',
      };
    }

    setText(str) {
      const clean = (str || '').trim();
      const fallback = this.getPresets()[0];
      this.text = clean.length ? clean.toUpperCase() : fallback;
      this.rebuildOffscreen();
      this.rebuildRepelGlyphs();
    }

    rebuildOffscreen() {
      if (!this.width || !this.height) return;
      const w = Math.max(200, Math.round(this.width));
      const h = Math.max(200, Math.round(this.height));
      this.offCanvas.width = w;
      this.offCanvas.height = h;
      const octx = this.offCtx;
      const colors = this.getColors();

      octx.clearRect(0, 0, w, h);

      const rows = 4;
      const padTop = 52;
      const padBottom = 26;
      const lineH = (h - padTop - padBottom) / rows;
      const displayStr = this.text;

      for (let i = 0; i < rows; i++) {
        // 动态拟合字号以撑满画幅宽度并避免遮挡右上 HUD
        let fontSize = Math.min(lineH * 0.84, 165);
        octx.font = `900 ${fontSize}px "Syne", "Noto Sans SC", "Arial Black", sans-serif`;
        const measured = octx.measureText(displayStr).width || 1;
        const targetW = w * 0.86;
        if (measured > targetW) {
          fontSize = fontSize * (targetW / measured);
        }

        octx.font = `900 ${fontSize}px "Syne", "Noto Sans SC", "Arial Black", sans-serif`;
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        const cy = padTop + lineH * (i + 0.5);

        if (i % 2 === 1) {
          octx.lineWidth = Math.max(2.5, fontSize * 0.025);
          octx.strokeStyle = i === 1 ? colors.accent : colors.fg;
          octx.strokeText(displayStr, w / 2, cy);
        } else {
          octx.fillStyle = colors.fg;
          octx.fillText(displayStr, w / 2, cy);
        }
      }
    }

    rebuildRepelGlyphs() {
      if (!this.width || !this.height) return;
      this.glyphs = [];
      const chars = Array.from(this.text.replace(/\s+/g, ''));
      const pool = chars.length ? chars : ['K', 'I', 'N', 'E', 'T', 'A'];
      const cols = Math.max(7, Math.min(12, Math.floor(this.width / 105)));
      const rows = Math.max(4, Math.min(7, Math.floor(this.height / 105)));
      const padX = this.width * 0.09;
      const padY = this.height * 0.12;
      const stepX = (this.width - padX * 2) / Math.max(1, cols - 1);
      const stepY = (this.height - padY * 2) / Math.max(1, rows - 1);

      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const rx = padX + c * stepX;
          const ry = padY + r * stepY;
          this.glyphs.push({
            ch: pool[idx % pool.length],
            rx,
            ry,
            x: rx,
            y: ry,
            vx: 0,
            vy: 0,
            rot: 0,
            scale: 1,
            highlight: (r + c) % 5 === 0,
          });
          idx++;
        }
      }
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(rect.width * this.dpr);
      this.canvas.height = Math.round(rect.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.rebuildOffscreen();
      this.rebuildRepelGlyphs();
      if (this.active) this.render();
    }

    bindEvents() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        return {
          px,
          py,
          nx: Math.max(0, Math.min(1, px / (rect.width || 1))),
          ny: Math.max(0, Math.min(1, py / (rect.height || 1))),
        };
      };

      this.canvas.addEventListener('pointermove', (e) => {
        const p = getPos(e);
        this.pointer.px = p.px;
        this.pointer.py = p.py;
        this.pointer.x = p.nx;
        this.pointer.y = p.ny;
        this.pointer.inside = true;
      });

      this.canvas.addEventListener('pointerleave', () => {
        this.pointer.inside = false;
      });

      const inputEl = this.inputEl || document.getElementById('type-input');
      if (inputEl) {
        inputEl.addEventListener('input', (e) => {
          this.usingPreset = false;
          this.setText(e.target.value);
        });
      }

      document.querySelectorAll('[data-type-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-type-mode]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          this.mode = btn.dataset.typeMode;
          if (this.mode === 'repel') this.rebuildRepelGlyphs();
        });
      });

      const presetBtn = document.getElementById('btn-type-preset');
      if (presetBtn) {
        presetBtn.addEventListener('click', () => {
          const presets = this.getPresets();
          this.presetIdx = (this.presetIdx + 1) % presets.length;
          const next = presets[this.presetIdx];
          this.usingPreset = true;
          if (inputEl) inputEl.value = next;
          this.setText(next);
        });
      }

      if (window.KinetaI18n && typeof window.KinetaI18n.onChange === 'function') {
        window.KinetaI18n.onChange(() => {
          const presets = this.getPresets();
          const curVal = inputEl ? inputEl.value : this.text;
          if (this.usingPreset || this.isPresetText(curVal)) {
            const next = presets[this.presetIdx % presets.length];
            this.usingPreset = true;
            if (inputEl) inputEl.value = next;
            this.setText(next);
            if (this.active) this.render();
          }
        });
      }

      const invertBtn = document.getElementById('btn-type-invert');
      if (invertBtn) {
        invertBtn.addEventListener('click', () => {
          this.inverted = !this.inverted;
          if (this.pillarEl) this.pillarEl.classList.toggle('is-inverted', this.inverted);
          this.rebuildOffscreen();
        });
      }
    }

    renderSliceMode(colors) {
      const ctx = this.ctx;
      const bands = 7;
      const focusY = this.pointer.inside
        ? this.pointer.smoothY
        : 0.5 + Math.sin(this.time * 0.9) * 0.28;
      const driftX = (this.pointer.smoothX - 0.5) * 60;

      // 计算 7 条弹性字带的归一化高度权重（靠近指针的行暴涨为巨幅主视觉）
      const weights = [];
      let totalW = 0;
      for (let i = 0; i < bands; i++) {
        const bandPos = (i + 0.5) / bands;
        const dist = Math.abs(bandPos - focusY);
        const pulse = Math.sin(this.time * 1.4 + i * 0.85) * 0.14;
        const w = 0.28 + Math.exp(-(dist * dist) / 0.048) * 2.85 + Math.max(0, pulse);
        weights.push(w);
        totalW += w;
      }

      const padTop = 54;
      const padBottom = 30;
      const availH = Math.max(120, this.height - padTop - padBottom);
      let curY = padTop;

      // 先测出标准字宽，方便横向精确缩放撑满海报
      const baseSize = 120;
      ctx.font = `900 ${baseSize}px "Syne", "Noto Sans SC", "Arial Black", sans-serif`;
      const baseWidth = Math.max(60, ctx.measureText(this.text).width);
      const targetWidth = this.width * 0.86;
      const scaleX = targetWidth / baseWidth;

      for (let i = 0; i < bands; i++) {
        const bandH = (weights[i] / totalW) * availH;
        const midY = curY + bandH * 0.5;
        const isHero = weights[i] === Math.max(...weights);

        // 建筑分割细线
        ctx.strokeStyle = colors.dim;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(24, curY);
        ctx.lineTo(this.width - 24, curY);
        ctx.stroke();

        // 透视纵横拉伸排版
        const scaleY = (bandH * 0.86) / (baseSize * 0.78);
        const shiftX = Math.sin(this.time * 1.1 + i * 0.7) * 14 + driftX * (i % 2 === 0 ? 1 : -0.7);

        ctx.save();
        ctx.translate(this.width / 2 + shiftX, midY);
        ctx.scale(scaleX, Math.max(0.18, scaleY));
        ctx.font = `900 ${baseSize}px "Syne", "Noto Sans SC", "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (isHero) {
          ctx.fillStyle = colors.accent;
          ctx.fillText(this.text, 0, 0);
        } else if (i % 2 === 1) {
          ctx.lineWidth = 2.4 / Math.max(0.35, Math.min(scaleX, scaleY));
          ctx.strokeStyle = colors.fg;
          ctx.strokeText(this.text, 0, 0);
        } else {
          ctx.fillStyle = colors.fg;
          ctx.fillText(this.text, 0, 0);
        }
        ctx.restore();

        curY += bandH;
      }
    }

    renderWaveMode(colors) {
      const ctx = this.ctx;
      const slices = 76;
      const sliceH = this.height / slices;
      const amp = this.pointer.inside ? 46 : 28;
      const freq = 0.09 + this.pointer.smoothX * 0.14;
      const focusY = this.pointer.smoothY * this.height;

      for (let i = 0; i < slices; i++) {
        const sy = i * sliceH;
        const distY = Math.abs(sy - focusY);
        const boost = Math.exp(-(distY * distY) / 28000);
        const offsetX = Math.sin(this.time * 2.5 + i * freq) * (amp * (0.45 + boost * 1.15));

        ctx.drawImage(
          this.offCanvas,
          0,
          sy,
          this.offCanvas.width,
          sliceH + 0.8,
          offsetX,
          sy,
          this.width,
          sliceH + 0.8
        );

        // 光标焦点扫过带出瑞士荧光标尺条
        if (this.pointer.inside && distY < 16) {
          ctx.fillStyle = colors.accent;
          ctx.globalAlpha = 0.16;
          ctx.fillRect(0, sy, this.width, sliceH);
          ctx.globalAlpha = 1;
        }
      }
    }

    renderRepelMode(colors) {
      const ctx = this.ctx;
      const radius = Math.min(this.width, this.height) * 0.34;
      const fontSize = Math.min(84, Math.max(44, this.width / 15));

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (const g of this.glyphs) {
        // 弹性回位
        g.vx += (g.rx - g.x) * 0.09;
        g.vy += (g.ry - g.y) * 0.09;

        let energy = 0;
        if (this.pointer.inside) {
          const dx = g.x - this.pointer.px;
          const dy = g.y - this.pointer.py;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < radius) {
            const ratio = 1 - dist / radius;
            energy = ratio;
            const push = ratio * ratio * 16;
            g.vx += (dx / dist) * push;
            g.vy += (dy / dist) * push;
          }
        }

        g.vx *= 0.82;
        g.vy *= 0.82;
        g.x += g.vx;
        g.y += g.vy;

        const targetRot = (g.vx * 0.032) + Math.sin(this.time + g.rx * 0.01) * 0.06;
        const targetScale = 1 + energy * 0.55;
        g.rot += (targetRot - g.rot) * 0.18;
        g.scale += (targetScale - g.scale) * 0.18;

        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.rot);
        ctx.scale(g.scale, g.scale);
        ctx.font = `900 ${fontSize}px "Syne", "Noto Sans SC", "Arial Black", sans-serif`;

        if (energy > 0.35 || g.highlight) {
          ctx.fillStyle = colors.accent;
          ctx.fillText(g.ch, 0, 0);
        } else if (Math.hypot(g.x - g.rx, g.y - g.ry) > 12) {
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = colors.fg;
          ctx.strokeText(g.ch, 0, 0);
        } else {
          ctx.fillStyle = colors.fg;
          ctx.fillText(g.ch, 0, 0);
        }
        ctx.restore();
      }
    }

    render() {
      const ctx = this.ctx;
      const colors = this.getColors();

      this.time += 0.025;
      this.pointer.smoothX += (this.pointer.x - this.pointer.smoothX) * 0.12;
      this.pointer.smoothY += (this.pointer.y - this.pointer.smoothY) * 0.12;

      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, this.width, this.height);

      // 四角瑞士海报裁切定位角标
      ctx.strokeStyle = colors.dim;
      ctx.lineWidth = 2;
      const m = 18;
      ctx.strokeRect(m, m, this.width - m * 2, this.height - m * 2);

      if (this.mode === 'slice') {
        this.renderSliceMode(colors);
      } else if (this.mode === 'wave') {
        this.renderWaveMode(colors);
      } else {
        this.renderRepelMode(colors);
      }

      if (this.hudEl) {
        this.hudEl.textContent = `MODE ${this.mode.toUpperCase()} · "${this.text}"`;
      }
    }

    start() {
      if (this.active) return;
      this.active = true;
      this.resize();
      const loop = () => {
        if (!this.active) return;
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.active = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
  }

  window.KinetaEngines.KineticTypeEngine = KineticTypeEngine;
})();
