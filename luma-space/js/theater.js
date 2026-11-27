/**
 * LUMA · 光境空间 — 液态玻璃丝滑切换剧场 (4 幕实时可触摸视觉艺术场)
 * 01 极光流场 Aurora | 02 磁力秩序 Magnetic | 03 空间声环 Ripples | 04 光学棱镜 Prism
 */

import { MOODS } from './liquid-orb.js';

const SCENES = [
  {
    id: 'aurora',
    tag: 'EXPERIENCE 01 · AURORA',
    title: '丝绸极光流场',
    desc: '多层柔焦光带如高空极光般缓动。滑动指针轻拨光幕，感受近乎零阻力的流体丝滑感。',
  },
  {
    id: 'magnetic',
    tag: 'EXPERIENCE 02 · MAGNETIC',
    title: '磁力几何秩序',
    desc: '精密排布的微光指针矩阵在静默中待命；光标掠过之处，全场如麦浪般顺滑偏转并泛起微光。',
  },
  {
    id: 'ripples',
    tag: 'EXPERIENCE 03 · ACOUSTIC',
    title: '空间光学涟漪',
    desc: '同心透视光环以不同景深频率呼吸扩散，随指尖坐标产生丝滑的立体视差错位。',
  },
  {
    id: 'prism',
    tag: 'EXPERIENCE 04 · PRISM',
    title: '液态玻璃棱镜',
    desc: '多面磨砂光学棱片将纯白光束拆解为细腻柔和的色散光幕，随指针角度实时折射流动。',
  },
];

export class MorphingTheater {
  constructor() {
    this.canvas = document.getElementById('theater-canvas');
    this.ctx = this.canvas?.getContext('2d');
    this.captionEl = document.getElementById('theater-caption');
    this.tagEl = document.getElementById('theater-tag');
    this.titleEl = document.getElementById('theater-title');
    this.descEl = document.getElementById('theater-desc');
    this.playBtn = document.getElementById('theater-play');
    this.tabs = Array.from(document.querySelectorAll('[data-theater-scene]'));

    this.sceneIdx = 0;
    this.moodKey = 'aurora';
    this.autoPlay = true;
    this.autoTimer = null;

    this.w = 0;
    this.h = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.px = 0.5;
    this.py = 0.5;
    this.tx = 0.5;
    this.ty = 0.5;
    this.t = 0;
    this.visible = true;

    this.init();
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
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    this.canvas.addEventListener(
      'pointermove',
      (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / this.w));
        this.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / this.h));
      },
      { passive: true }
    );

    this.tabs.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this.switchScene(idx);
        this.restartAuto();
      });
    });

    this.playBtn?.addEventListener('click', () => {
      this.autoPlay = !this.autoPlay;
      this.syncPlayBtn();
      this.restartAuto();
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
      });
      io.observe(this.canvas);
    }

    this.updateCaption(0);
    this.syncPlayBtn();
    this.restartAuto();
    this.loop();
  }

  setMood(key) {
    if (MOODS[key]) this.moodKey = key;
  }

  syncPlayBtn() {
    if (!this.playBtn) return;
    this.playBtn.textContent = this.autoPlay ? '❚❚' : '▶';
    this.playBtn.setAttribute('aria-label', this.autoPlay ? '暂停自动轮播' : '开启自动轮播');
  }

  restartAuto() {
    clearInterval(this.autoTimer);
    if (!this.autoPlay) return;
    this.autoTimer = setInterval(() => {
      if (this.visible) {
        this.switchScene((this.sceneIdx + 1) % SCENES.length);
      }
    }, 6500);
  }

  updateCaption(idx) {
    const sc = SCENES[idx];
    if (this.tagEl) this.tagEl.textContent = sc.tag;
    if (this.titleEl) this.titleEl.textContent = sc.title;
    if (this.descEl) this.descEl.textContent = sc.desc;
    this.tabs.forEach((t, i) => t.classList.toggle('is-active', i === idx));
  }

  switchScene(nextIdx) {
    if (nextIdx === this.sceneIdx) return;
    this.canvas?.classList.add('is-morphing');
    this.captionEl?.classList.add('is-morphing');
    setTimeout(() => {
      this.sceneIdx = nextIdx;
      this.updateCaption(nextIdx);
      this.canvas?.classList.remove('is-morphing');
      this.captionEl?.classList.remove('is-morphing');
    }, 240);
  }

  drawAurora(m) {
    const ctx = this.ctx;
    ctx.fillStyle = '#07080E';
    ctx.fillRect(0, 0, this.w, this.h);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const colors = [m.c1, m.c2, m.c3];
    for (let layer = 0; layer < 3; layer++) {
      const [r, g, b] = colors[layer];
      ctx.beginPath();
      const baseY = this.h * (0.45 + layer * 0.14);
      ctx.moveTo(0, this.h);
      for (let x = 0; x <= this.w; x += 14) {
        const u = x / this.w;
        const dist = Math.abs(u - this.px);
        const pull = Math.exp(-dist * dist * 16) * (this.py - 0.5) * 140;
        const y =
          baseY +
          Math.sin(u * 4.5 + this.t * (0.7 + layer * 0.25) + layer * 2) * 48 +
          Math.cos(u * 2.2 - this.t * 0.5) * 32 +
          pull;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(this.w, this.h);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, baseY - 90, 0, this.h);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.52)`);
      grad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.14)`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.restore();
  }

  drawMagnetic(m) {
    const ctx = this.ctx;
    ctx.fillStyle = '#07080D';
    ctx.fillRect(0, 0, this.w, this.h);

    const cols = 20;
    const rows = 11;
    const cellW = this.w / (cols + 1);
    const cellH = this.h / (rows + 1);
    const mx = this.px * this.w;
    const my = this.py * this.h;
    const maxR = Math.min(this.w, this.h) * 0.42;

    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const x = c * cellW;
        const y = r * cellH;
        const dx = mx - x;
        const dy = my - y;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const inf = Math.max(0, 1 - dist / maxR);
        const len = 8 + inf * 14;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle + Math.sin(this.t + c * 0.2 + r * 0.2) * 0.18 * (1 - inf));

        const col = inf > 0.45 ? m.c3 : m.c1;
        ctx.strokeStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${(0.22 + inf * 0.78).toFixed(2)})`;
        ctx.lineWidth = 1.4 + inf * 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-len * 0.5, 0);
        ctx.lineTo(len * 0.5, 0);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  drawRipples(m) {
    const ctx = this.ctx;
    ctx.fillStyle = '#06070B';
    ctx.fillRect(0, 0, this.w, this.h);

    const count = 13;
    const baseCx = this.w * 0.55;
    const baseCy = this.h * 0.54;
    const offX = (this.px - 0.5) * 140;
    const offY = (this.py - 0.5) * 90;

    for (let i = 1; i <= count; i++) {
      const k = i / count;
      const cx = baseCx + offX * k;
      const cy = baseCy + offY * k;
      const radius = k * Math.min(this.w, this.h) * 0.52 + Math.sin(this.t * 1.4 - i * 0.55) * 10;
      const col = i % 2 === 0 ? m.c1 : m.c3;

      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(6, radius), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${(0.12 + (1 - k) * 0.55).toFixed(2)})`;
      ctx.lineWidth = 1.2 + (1 - k) * 2;
      ctx.stroke();
    }
  }

  drawPrism(m) {
    const ctx = this.ctx;
    ctx.fillStyle = '#090A10';
    ctx.fillRect(0, 0, this.w, this.h);

    const slats = 14;
    const slatW = this.w / slats;
    const colors = [m.c1, m.c2, m.c3];

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < slats; i++) {
      const x = i * slatW;
      const u = i / slats;
      const dist = Math.abs(u - this.px);
      const glow = Math.exp(-dist * dist * 14);
      const col = colors[i % 3];
      const shift = Math.sin(this.t * 0.9 + i * 0.45) * 38;

      const grad = ctx.createLinearGradient(x, 0, x + slatW, this.h);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.3 + this.py * 0.25, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${(0.14 + glow * 0.62).toFixed(2)})`);
      grad.addColorStop(0.75, `rgba(255, 255, 255, ${(0.04 + glow * 0.24).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, shift, slatW - 4, this.h);
    }
    ctx.restore();
  }

  render() {
    if (!this.ctx) return;
    this.t += 0.018;
    this.px += (this.tx - this.px) * 0.08;
    this.py += (this.ty - this.py) * 0.08;

    const m = MOODS[this.moodKey] || MOODS.aurora;
    const id = SCENES[this.sceneIdx]?.id || 'aurora';
    if (id === 'aurora') this.drawAurora(m);
    else if (id === 'magnetic') this.drawMagnetic(m);
    else if (id === 'ripples') this.drawRipples(m);
    else this.drawPrism(m);
  }

  loop() {
    if (this.visible) this.render();
    requestAnimationFrame(() => this.loop());
  }
}
