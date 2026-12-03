/**
 * 墨韵 · MÒYÙN — 四季动态水墨山水视差长卷 (Four Seasons Parallax Ink Scroll)
 * 5 层叠加淡墨山峦 + 缓慢流动云岚 + 指针景深视差 + 春雨/夏萤/秋枫/冬雪丝滑流体切换。
 */

import { t, onLanguageChange } from './i18n.js';

const SEASONS = {
  spring: {
    meta: 'SEASON 01 // SPRING · CELADON & MIST',
    skyTop: [224, 232, 224],
    skyBot: [243, 239, 230],
    sun: [225, 198, 166],
    mountain: [62, 92, 82],
    particle: 'rain',
  },
  summer: {
    meta: 'SEASON 02 // SUMMER · MALACHITE & FIREFLIES',
    skyTop: [212, 226, 224],
    skyBot: [238, 240, 231],
    sun: [236, 214, 152],
    mountain: [44, 82, 88],
    particle: 'firefly',
  },
  autumn: {
    meta: 'SEASON 03 // AUTUMN · OCHRE & MAPLE',
    skyTop: [234, 218, 198],
    skyBot: [245, 236, 222],
    sun: [198, 92, 62],
    mountain: [110, 74, 54],
    particle: 'leaf',
  },
  winter: {
    meta: 'SEASON 04 // WINTER · PINE INK & SNOW',
    skyTop: [216, 221, 226],
    skyBot: [244, 243, 240],
    sun: [212, 216, 220],
    mountain: [42, 48, 54],
    particle: 'snow',
  },
};

const lerp = (a, b, tVal) => a + (b - a) * tVal;
const lerpRGB = (c, tgt, tVal) => {
  c[0] = lerp(c[0], tgt[0], tVal);
  c[1] = lerp(c[1], tgt[1], tVal);
  c[2] = lerp(c[2], tgt[2], tVal);
};

export class SeasonsScroll {
  constructor() {
    this.canvas = document.getElementById('seasons-canvas');
    this.ctx = this.canvas?.getContext('2d');
    this.poemBox = document.getElementById('scroll-poem-box');
    this.poemTitle = document.getElementById('scroll-poem-title');
    this.poemLine = document.getElementById('scroll-poem-line');
    this.metaEl = document.getElementById('season-meta');

    this.seasonKey = 'spring';
    this.cur = {
      skyTop: [...SEASONS.spring.skyTop],
      skyBot: [...SEASONS.spring.skyBot],
      sun: [...SEASONS.spring.sun],
      mountain: [...SEASONS.spring.mountain],
    };

    this.w = 0;
    this.h = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.px = 0.5;
    this.tx = 0.5;
    this.t = 0;
    this.visible = true;
    this.particles = [];

    this.init();
  }

  updateSeasonText(key = this.seasonKey) {
    const data = SEASONS[key];
    if (!data) return;
    if (this.poemTitle) this.poemTitle.textContent = t(`seasons.${key}Title`);
    if (this.poemLine) this.poemLine.textContent = t(`seasons.${key}Line`);
    if (this.metaEl) this.metaEl.textContent = data.meta;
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
      this.seedParticles();
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    this.canvas.addEventListener(
      'pointermove',
      (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / this.w));
      },
      { passive: true }
    );

    const tabs = Array.from(document.querySelectorAll('[data-season]'));
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.season;
        if (!SEASONS[key] || key === this.seasonKey) return;
        tabs.forEach((b) => b.classList.toggle('is-active', b === btn));
        this.switchSeason(key);
      });
    });

    this.updateSeasonText(this.seasonKey);
    onLanguageChange(() => this.updateSeasonText(this.seasonKey));

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
      });
      io.observe(this.canvas);
    }

    this.loop();
  }

  seedParticles() {
    this.particles = [];
    for (let i = 0; i < 48; i++) {
      this.particles.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        s: 1 + Math.random() * 2.4,
        v: 0.4 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  switchSeason(key) {
    this.seasonKey = key;
    this.poemBox?.classList.add('is-fading');
    setTimeout(() => {
      this.updateSeasonText(key);
      this.poemBox?.classList.remove('is-fading');
    }, 240);
  }

  drawMountainLayer(layerIdx, total) {
    const ctx = this.ctx;
    const depth = (layerIdx + 1) / total;
    const [mr, mg, mb] = this.cur.mountain;
    const parallax = (this.px - 0.5) * (18 + layerIdx * 24);
    const baseY = this.h * (0.44 + layerIdx * 0.115);
    const amp = 46 - layerIdx * 4;
    const alpha = 0.15 + depth * 0.62;

    ctx.beginPath();
    ctx.moveTo(0, this.h);
    for (let x = 0; x <= this.w + 16; x += 12) {
      const u = (x + parallax) / this.w;
      const ridge =
        Math.sin(u * (3.2 + layerIdx * 0.8) + layerIdx * 1.9) * amp +
        Math.cos(u * (7.1 + layerIdx * 1.1) - layerIdx * 0.7) * (amp * 0.36) +
        Math.sin(u * 13 + layerIdx) * 6;
      ctx.lineTo(x, baseY + ridge);
    }
    ctx.lineTo(this.w, this.h);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, baseY - amp, 0, this.h);
    grad.addColorStop(0, `rgba(${mr | 0}, ${mg | 0}, ${mb | 0}, ${alpha.toFixed(2)})`);
    grad.addColorStop(0.65, `rgba(${mr | 0}, ${mg | 0}, ${mb | 0}, ${(alpha * 0.5).toFixed(2)})`);
    grad.addColorStop(1, `rgba(${this.cur.skyBot[0] | 0}, ${this.cur.skyBot[1] | 0}, ${this.cur.skyBot[2] | 0}, 0.88)`);
    ctx.fillStyle = grad;
    ctx.fill();

    // 层间柔雾云岚
    if (layerIdx === 1 || layerIdx === 3) {
      const mistY = baseY + 18 + Math.sin(this.t * 0.4 + layerIdx) * 8;
      const mist = ctx.createLinearGradient(0, mistY - 26, 0, mistY + 38);
      mist.addColorStop(0, 'rgba(247, 244, 237, 0)');
      mist.addColorStop(0.5, 'rgba(247, 244, 237, 0.38)');
      mist.addColorStop(1, 'rgba(247, 244, 237, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, mistY - 26, this.w, 64);
    }
  }

  drawParticles() {
    const ctx = this.ctx;
    const type = SEASONS[this.seasonKey].particle;
    for (const p of this.particles) {
      if (type === 'rain') {
        p.x -= 0.7;
        p.y += p.v * 3.8;
        ctx.strokeStyle = 'rgba(72, 102, 95, 0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 3, p.y + 11);
        ctx.stroke();
      } else if (type === 'firefly') {
        p.x += Math.sin(this.t + p.phase) * 0.6;
        p.y -= p.v * 0.45;
        const glow = 0.25 + 0.65 * Math.abs(Math.sin(this.t * 2 + p.phase));
        ctx.fillStyle = `rgba(235, 206, 114, ${glow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s * 1.1, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'leaf') {
        p.x += Math.sin(this.t * 1.2 + p.phase) * 0.9 - 0.5;
        p.y += p.v * 0.85;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(this.t + p.phase);
        ctx.fillStyle = 'rgba(184, 68, 46, 0.62)';
        ctx.fillRect(-p.s * 1.4, -p.s * 0.6, p.s * 2.8, p.s * 1.2);
        ctx.restore();
      } else {
        p.x += Math.sin(this.t * 0.8 + p.phase) * 0.5;
        p.y += p.v * 0.9;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      if (p.y > this.h + 12) {
        p.y = -12;
        p.x = Math.random() * this.w;
      }
      if (p.y < -16) {
        p.y = this.h + 8;
        p.x = Math.random() * this.w;
      }
      if (p.x < -12) p.x = this.w + 10;
      if (p.x > this.w + 12) p.x = -10;
    }
  }

  render() {
    if (!this.ctx) return;
    this.t += 0.016;
    this.px += (this.tx - this.px) * 0.06;

    const tgt = SEASONS[this.seasonKey];
    lerpRGB(this.cur.skyTop, tgt.skyTop, 0.045);
    lerpRGB(this.cur.skyBot, tgt.skyBot, 0.045);
    lerpRGB(this.cur.sun, tgt.sun, 0.045);
    lerpRGB(this.cur.mountain, tgt.mountain, 0.045);

    const ctx = this.ctx;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.h);
    skyGrad.addColorStop(0, `rgb(${this.cur.skyTop[0] | 0}, ${this.cur.skyTop[1] | 0}, ${this.cur.skyTop[2] | 0})`);
    skyGrad.addColorStop(1, `rgb(${this.cur.skyBot[0] | 0}, ${this.cur.skyBot[1] | 0}, ${this.cur.skyBot[2] | 0})`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.w, this.h);

    // 淡晕日/月轮
    const sx = this.w * 0.24 - (this.px - 0.5) * 20;
    const sy = this.h * 0.26;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.min(this.w, this.h) * 0.095, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.cur.sun[0] | 0}, ${this.cur.sun[1] | 0}, ${this.cur.sun[2] | 0}, 0.65)`;
    ctx.fill();

    // 五层水墨远近山峦
    for (let i = 0; i < 5; i++) {
      this.drawMountainLayer(i, 5);
    }

    this.drawParticles();
  }

  loop() {
    if (this.visible) this.render();
    requestAnimationFrame(() => this.loop());
  }
}
