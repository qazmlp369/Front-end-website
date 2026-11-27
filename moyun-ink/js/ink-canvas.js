/**
 * 墨韵 · MÒYÙN — 首屏生宣水墨晕染引擎 (Interactive Rice-Paper Ink Canvas)
 * 特性：速度感应浓淡墨锋、疾行飞白枯笔、点击落墨自然扩散、开屏自带意境水墨起手势。
 */

const PIGMENTS = {
  pine: { light: [25, 27, 28], dark: [232, 226, 214], name: '松烟墨' },
  celadon: { light: [56, 98, 86], dark: [120, 174, 158], name: '青黛' },
  indigo: { light: [48, 88, 112], dark: [104, 160, 190], name: '石青' },
  cinnabar: { light: [184, 59, 42], dark: [216, 86, 68], name: '朱砂' },
};

export class InkWashCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.mode = 'paper'; // paper | night
    this.pigment = 'pine';

    this.drops = [];
    this.lastPt = null;
    this.visible = true;

    this.resize();
    this.seedOpeningWash();
    this.bindEvents();
    this.loop();
  }

  getPigmentRGB(key = this.pigment) {
    const p = PIGMENTS[key] || PIGMENTS.pine;
    return this.mode === 'night' ? p.dark : p.light;
  }

  setMode(mode) {
    this.mode = mode === 'night' ? 'night' : 'paper';
    this.clearAndSeed();
  }

  setPigment(key) {
    if (PIGMENTS[key]) this.pigment = key;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.seedOpeningWash();
  }

  /** 开屏自动晕染三笔留白远山气韵，令首屏瞬间充满东方艺术张力 */
  seedOpeningWash() {
    this.drops = [];
    this.ctx.clearRect(0, 0, this.width, this.height);
    const w = this.width;
    const h = this.height;
    this.spawnDrop(w * 0.64, h * 0.44, 68, 'pine', 0.11);
    this.spawnDrop(w * 0.72, h * 0.56, 88, 'celadon', 0.09);
    this.spawnDrop(w * 0.54, h * 0.62, 54, 'indigo', 0.08);
  }

  clearAndSeed(blank = false) {
    this.drops = [];
    this.ctx.clearRect(0, 0, this.width, this.height);
    if (!blank) this.seedOpeningWash();
  }

  spawnDrop(x, y, maxR = 46, pigmentKey = this.pigment, baseAlpha = 0.16) {
    const lobes = [];
    const n = 10;
    for (let i = 0; i < n; i++) {
      lobes.push({
        angle: (Math.PI * 2 * i) / n + Math.random() * 0.35,
        dist: 0.25 + Math.random() * 0.55,
        scale: 0.45 + Math.random() * 0.55,
      });
    }
    this.drops.push({
      x,
      y,
      r: 4,
      maxR,
      alpha: baseAlpha,
      rgb: this.getPigmentRGB(pigmentKey),
      lobes,
    });
    if (this.drops.length > 26) this.drops.shift();
  }

  drawBrushStroke(x1, y1, x2, y2) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist < 1.5 || dist > 160) return;

    const [r, g, b] = this.getPigmentRGB();
    const speedFactor = Math.min(1, dist / 46);
    const radius = Math.max(2.2, (1 - speedFactor * 0.72) * 14);
    const alpha = Math.max(0.025, (1 - speedFactor * 0.65) * 0.09);
    const steps = Math.max(2, Math.ceil(dist / 3));

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;

      // 柔墨边缘晕染
      const grad = this.ctx.createRadialGradient(px, py, 0, px, py, radius * 1.45);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
      grad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${alpha * 0.35})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.arc(px, py, radius * 1.45, 0, Math.PI * 2);
      this.ctx.fill();

      // 疾行飞白枯笔丝痕
      if (speedFactor > 0.42 && i % 2 === 0) {
        const bristle = (Math.random() - 0.5) * radius * 1.6;
        this.ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 1.15})`;
        this.ctx.fillRect(px + bristle, py - bristle * 0.5, 1.5, 1.5);
      }
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });

    this.canvas.addEventListener(
      'pointermove',
      (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (this.lastPt) {
          this.drawBrushStroke(this.lastPt.x, this.lastPt.y, x, y);
        }
        this.lastPt = { x, y };
      },
      { passive: true }
    );

    this.canvas.addEventListener('pointerleave', () => {
      this.lastPt = null;
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.spawnDrop(x, y, 42 + Math.random() * 28, this.pigment, 0.14);
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
      });
      io.observe(this.canvas);
    }
  }

  stepDrops() {
    const ctx = this.ctx;
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.r += (d.maxR - d.r) * 0.055 + 0.45;
      d.alpha *= 0.945;

      const [r, g, b] = d.rgb;
      for (const lb of d.lobes) {
        const cx = d.x + Math.cos(lb.angle) * d.r * lb.dist;
        const cy = d.y + Math.sin(lb.angle) * d.r * lb.dist;
        const rad = d.r * lb.scale;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(d.alpha * 0.22).toFixed(4)})`);
        grad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, ${(d.alpha * 0.07).toFixed(4)})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      if (d.alpha < 0.004 || d.r >= d.maxR * 0.98) {
        this.drops.splice(i, 1);
      }
    }
  }

  loop() {
    if (this.visible && this.drops.length > 0) {
      this.stepDrops();
    }
    requestAnimationFrame(() => this.loop());
  }
}
