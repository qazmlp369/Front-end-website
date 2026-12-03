/**
 * 墨韵 · MÒYÙN — 抚琴听泉 · 五声古琴阻尼丝弦交互引擎 (Pentatonic Guqin Strings)
 * 鼠标掠过或点击五根丝弦（宫商角徵羽），触发现实物理弹簧琴弦振动、淡墨波圈，
 * 并由 Web Audio API 实时合成温润空灵的古琴泛音。
 */

import { t, getLang, onLanguageChange } from './i18n.js';

const STRINGS = [
  { note: 'C4', freq: 261.63 },
  { note: 'D4', freq: 293.66 },
  { note: 'E4', freq: 329.63 },
  { note: 'G4', freq: 392.0 },
  { note: 'A4', freq: 440.0 },
];

export class GuqinStrings {
  constructor() {
    this.canvas = document.getElementById('guqin-canvas');
    this.ctx = this.canvas?.getContext('2d');
    this.noteDisplay = document.getElementById('guqin-note-display');

    this.audioCtx = null;
    this.mode = 'paper';
    this.w = 0;
    this.h = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.strings = STRINGS.map((s) => ({
      ...s,
      y: 0,
      amp: 0,
      vel: 0,
      pluckX: 0.5,
      lastPluck: 0,
    }));

    this.ripples = [];
    this.lastY = null;
    this.lastPluckedIdx = null;
    this.visible = true;

    this.init();
  }

  getStringMeta(idx) {
    const list = t('guqin.strings');
    if (Array.isArray(list) && list[idx]) return list[idx];
    return { display: STRINGS[idx]?.note || '', canvasLabel: STRINGS[idx]?.note || '' };
  }

  refreshLocale() {
    if (this.noteDisplay) {
      if (this.lastPluckedIdx === null) {
        this.noteDisplay.textContent = t('guqin.idleDisplay');
      } else {
        const s = this.strings[this.lastPluckedIdx];
        const meta = this.getStringMeta(this.lastPluckedIdx);
        this.noteDisplay.textContent = `${meta.display} · ${s.note} (${Math.round(s.freq)}Hz)`;
      }
    }
    this.render();
  }

  setMode(mode) {
    this.mode = mode === 'night' ? 'night' : 'paper';
  }

  ensureAudio() {
    if (!this.audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.audioCtx = new AC();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  /** 合成温润空灵的古琴基音 + 泛音 */
  playPluckSound(freq) {
    const ctx = this.ensureAudio();
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.18, now + 0.014);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    master.connect(ctx.destination);

    // 基音（柔润三角波）
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc1.connect(master);

    // 二次泛音（空灵正弦）
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    g2.gain.setValueAtTime(0.35, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    osc2.connect(g2).connect(master);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.3);
    osc2.stop(now + 1.2);
  }

  pluck(idx, nx = 0.5, dir = 1) {
    const s = this.strings[idx];
    if (!s) return;
    const now = performance.now();
    if (now - s.lastPluck < 140) return;
    s.lastPluck = now;
    this.lastPluckedIdx = idx;

    s.amp = 22 * dir;
    s.vel = 0;
    s.pluckX = Math.max(0.18, Math.min(0.88, nx));
    this.playPluckSound(s.freq);

    this.ripples.push({
      x: s.pluckX * this.w,
      y: s.y,
      r: 6,
      life: 1,
    });
    if (this.ripples.length > 10) this.ripples.shift();

    if (this.noteDisplay) {
      const meta = this.getStringMeta(idx);
      this.noteDisplay.textContent = `${meta.display} · ${s.note} (${Math.round(s.freq)}Hz)`;
    }
  }

  playDemoMelody() {
    const seq = [0, 2, 3, 4, 3, 2, 1, 0, 2, 4, 3];
    seq.forEach((stringIdx, step) => {
      setTimeout(() => {
        this.pluck(stringIdx, 0.35 + (step % 4) * 0.1, step % 2 === 0 ? 1 : -1);
      }, step * 310);
    });
  }

  init() {
    if (!this.canvas) return;
    const resize = () => {
      const rect = this.canvas.getBoundingClientRect();
      this.w = Math.max(1, rect.width);
      this.h = Math.max(1, rect.height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      const gap = this.h / (this.strings.length + 1);
      this.strings.forEach((s, i) => {
        s.y = gap * (i + 1);
      });
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    this.canvas.addEventListener(
      'pointermove',
      (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const nx = x / this.w;

        if (this.lastY !== null) {
          this.strings.forEach((s, idx) => {
            const crossedDown = this.lastY < s.y && y >= s.y;
            const crossedUp = this.lastY > s.y && y <= s.y;
            if (crossedDown || crossedUp) {
              this.pluck(idx, nx, crossedDown ? 1 : -1);
            }
          });
        }
        this.lastY = y;
      },
      { passive: true }
    );

    this.canvas.addEventListener('pointerleave', () => {
      this.lastY = null;
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      let nearestIdx = 0;
      let minD = Infinity;
      this.strings.forEach((s, i) => {
        const d = Math.abs(s.y - y);
        if (d < minD) {
          minD = d;
          nearestIdx = i;
        }
      });
      this.pluck(nearestIdx, x / this.w, 1);
    });

    document.getElementById('guqin-demo-btn')?.addEventListener('click', () => {
      this.playDemoMelody();
    });

    this.refreshLocale();
    onLanguageChange(() => this.refreshLocale());

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
      });
      io.observe(this.canvas);
    }

    this.loop();
  }

  render() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    const isNight = this.mode === 'night';
    const isEn = getLang() === 'en';
    const stringRGB = isNight ? '236, 231, 220' : '25, 27, 28';
    const accentRGB = isNight ? '212, 84, 66' : '184, 59, 42';
    const leftPad = isEn ? 86 : 30;
    const rightPad = 28;
    const spanW = Math.max(40, this.w - leftPad - rightPad);

    // 两侧古琴徽位装饰点
    ctx.fillStyle = `rgba(${stringRGB}, 0.22)`;
    [0.2, 0.35, 0.5, 0.65, 0.8].forEach((u) => {
      ctx.beginPath();
      ctx.arc(leftPad + u * spanW, 14, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 绘制淡墨涟漪
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += 2.6;
      rp.life *= 0.95;
      if (rp.life < 0.02) {
        this.ripples.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${accentRGB}, ${(rp.life * 0.42).toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // 阻尼弦物理更新与绘制
    this.strings.forEach((s, i) => {
      const force = -s.amp * 0.28;
      s.vel = (s.vel + force) * 0.91;
      s.amp += s.vel;
      if (Math.abs(s.amp) < 0.06 && Math.abs(s.vel) < 0.06) {
        s.amp = 0;
        s.vel = 0;
      }

      const energy = Math.min(1, Math.abs(s.amp) / 18);
      const ctrlX = Math.max(leftPad + 12, Math.min(this.w - rightPad - 12, s.pluckX * this.w));
      ctx.beginPath();
      ctx.moveTo(leftPad, s.y);
      ctx.quadraticCurveTo(ctrlX, s.y + s.amp * 1.9, this.w - rightPad, s.y);
      ctx.strokeStyle =
        energy > 0.08
          ? `rgba(${accentRGB}, ${(0.45 + energy * 0.55).toFixed(2)})`
          : `rgba(${stringRGB}, 0.32)`;
      ctx.lineWidth = 1.1 + i * 0.14 + energy * 1.2;
      ctx.stroke();

      // 左端弦名标（中文：宫商角徵羽；英文：Gong · C 等）
      const meta = this.getStringMeta(i);
      ctx.fillStyle = `rgba(${stringRGB}, ${energy > 0.08 ? 0.95 : 0.56})`;
      ctx.font = isEn
        ? '500 12px "Cormorant Garamond", "Noto Serif SC", Georgia, serif'
        : '12px "Noto Serif SC", "Songti SC", serif';
      ctx.fillText(meta.canvasLabel, 12, s.y + 4);
    });
  }

  loop() {
    if (this.visible) this.render();
    requestAnimationFrame(() => this.loop());
  }
}
