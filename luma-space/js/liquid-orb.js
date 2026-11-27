/**
 * LUMA · 光境空间 — 首屏 60fps 实时液态虹彩玻璃球引擎 (Liquid Prism Orb)
 * 采用多层柔和屏幕叠加(screen)光团、有机双谐波流体形变、镜面高光弯月与点击涟漪，
 * 复刻 Apple 液态玻璃与新一代 Siri 光学球体的丝滑流动质感。
 */

export const MOODS = {
  aurora: {
    name: '极光星海 · Aurora',
    css: { a: '#5E8BFF', b: '#A86BFF', c: '#38E4D8', glow: 'rgba(94, 139, 255, 0.36)' },
    c1: [94, 139, 255],
    c2: [168, 107, 255],
    c3: [56, 228, 216],
  },
  solstice: {
    name: '琥珀暮金 · Solstice',
    css: { a: '#FF8A4C', b: '#FF4F7B', c: '#FFD27A', glow: 'rgba(255, 138, 76, 0.38)' },
    c1: [255, 138, 76],
    c2: [255, 79, 123],
    c3: [255, 210, 122],
  },
  viridian: {
    name: '翡翠极地 · Viridian',
    css: { a: '#2ED3A7', b: '#2A7FFF', c: '#A3F7D2', glow: 'rgba(46, 211, 167, 0.36)' },
    c1: [46, 211, 167],
    c2: [42, 127, 255],
    c3: [163, 247, 210],
  },
  titanium: {
    name: '液态钛银 · Prism',
    css: { a: '#C4CDD9', b: '#7C8BA1', c: '#F5F7FA', glow: 'rgba(196, 205, 217, 0.32)' },
    c1: [196, 205, 217],
    c2: [124, 139, 161],
    c3: [245, 247, 250],
  },
};

const lerp = (a, b, t) => a + (b - a) * t;
const lerpRGB = (cur, tgt, t) => {
  cur[0] = lerp(cur[0], tgt[0], t);
  cur[1] = lerp(cur[1], tgt[1], t);
  cur[2] = lerp(cur[2], tgt[2], t);
};

export class LiquidOrbStage {
  constructor(canvas, { onCycleMood } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onCycleMood = onCycleMood;

    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.moodKey = 'aurora';
    this.cur = {
      c1: [...MOODS.aurora.c1],
      c2: [...MOODS.aurora.c2],
      c3: [...MOODS.aurora.c3],
    };

    this.pointer = { x: 0.5, y: 0.54, tx: 0.5, ty: 0.54, down: false };
    this.ripples = [];
    this.pulse = 0;
    this.t = 0;
    this.visible = true;

    this.resize();
    this.bindEvents();
    this.loop();
  }

  setMood(key) {
    if (!MOODS[key]) return;
    this.moodKey = key;
    this.pulse = 0.7;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });

    window.addEventListener(
      'pointermove',
      (e) => {
        const rect = this.canvas.getBoundingClientRect();
        if (e.clientY > rect.bottom + 80) return;
        this.pointer.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / this.width));
        this.pointer.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / this.height));
      },
      { passive: true }
    );

    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.pointer.down = true;
      this.pulse = 1;
      this.ripples.push({ x, y, r: 24, life: 1 });
      if (this.ripples.length > 4) this.ripples.shift();
      this.onCycleMood?.();
    });

    window.addEventListener('pointerup', () => {
      this.pointer.down = false;
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
      });
      io.observe(this.canvas);
    }
  }

  drawOrganicBlob(cx, cy, baseR, seed, colorRGB, alpha) {
    const ctx = this.ctx;
    const pts = 72;
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const wobble =
        Math.sin(a * 3 + this.t * 1.1 + seed) * 0.075 +
        Math.cos(a * 2 - this.t * 0.8 + seed * 1.7) * 0.065 +
        Math.sin(a * 5 + this.t * 1.5 - seed) * 0.025;
      const r = baseR * (1 + wobble + this.pulse * 0.12);
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(
      cx - baseR * 0.25,
      cy - baseR * 0.25,
      baseR * 0.08,
      cx,
      cy,
      baseR * 1.15
    );
    const [r, g, b] = colorRGB;
    grad.addColorStop(0, `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${alpha})`);
    grad.addColorStop(0.65, `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${alpha * 0.45})`);
    grad.addColorStop(1, `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0)`);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  render() {
    this.t += 0.018;
    const target = MOODS[this.moodKey];
    lerpRGB(this.cur.c1, target.c1, 0.06);
    lerpRGB(this.cur.c2, target.c2, 0.06);
    lerpRGB(this.cur.c3, target.c3, 0.06);

    this.pointer.x = lerp(this.pointer.x, this.pointer.tx, 0.065);
    this.pointer.y = lerp(this.pointer.y, this.pointer.ty, 0.065);
    this.pulse *= 0.93;

    const ctx = this.ctx;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, this.width, this.height);

    // 球心位于首屏视觉正中偏下（精准落在文字与底部色球胶囊之间的舞台空腔）
    const pullX = (this.pointer.x - 0.5) * 44;
    const pullY = (this.pointer.y - 0.56) * 30;
    const cx = this.width * 0.5 + pullX;
    const cy = this.height * 0.58 + pullY;
    const baseR = Math.min(this.width, this.height) * 0.175;

    // 外围极淡星云光晕
    const aura = ctx.createRadialGradient(cx, cy, baseR * 0.2, cx, cy, baseR * 2.9);
    aura.addColorStop(0, `rgba(${this.cur.c1[0] | 0}, ${this.cur.c1[1] | 0}, ${this.cur.c1[2] | 0}, 0.28)`);
    aura.addColorStop(0.5, `rgba(${this.cur.c2[0] | 0}, ${this.cur.c2[1] | 0}, ${this.cur.c2[2] | 0}, 0.1)`);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, this.width, this.height);

    // 屏幕混合模式叠加三层流光体，呈现 Apple 级液态虹彩
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    this.drawOrganicBlob(
      cx + Math.cos(this.t * 0.9) * 14,
      cy + Math.sin(this.t * 0.8) * 10,
      baseR * 1.06,
      0.5,
      this.cur.c1,
      0.92
    );
    this.drawOrganicBlob(
      cx - Math.cos(this.t * 0.7) * 18,
      cy + Math.sin(this.t * 1.1) * 12,
      baseR * 0.98,
      2.3,
      this.cur.c2,
      0.86
    );
    this.drawOrganicBlob(
      cx + Math.sin(this.t * 1.2) * 12,
      cy - Math.cos(this.t * 0.9) * 14,
      baseR * 0.84,
      4.1,
      this.cur.c3,
      0.88
    );
    ctx.restore();

    // 液态玻璃球外壳与镜面高光弯月
    ctx.save();
    const shellR = baseR * (0.94 + this.pulse * 0.06);
    const rimGrad = ctx.createLinearGradient(cx - shellR, cy - shellR, cx + shellR, cy + shellR);
    rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    rimGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
    rimGrad.addColorStop(1, `rgba(${this.cur.c3[0] | 0}, ${this.cur.c3[1] | 0}, ${this.cur.c3[2] | 0}, 0.55)`);
    ctx.beginPath();
    ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 左上高光液滴反光
    const spec = ctx.createRadialGradient(
      cx - shellR * 0.34,
      cy - shellR * 0.36,
      2,
      cx - shellR * 0.34,
      cy - shellR * 0.36,
      shellR * 0.52
    );
    spec.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
    spec.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
    spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = spec;
    ctx.beginPath();
    ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 点击激荡涟漪光环
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += 7.5;
      rp.life *= 0.945;
      if (rp.life < 0.02) {
        this.ripples.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${this.cur.c3[0] | 0}, ${this.cur.c3[1] | 0}, ${this.cur.c3[2] | 0}, ${rp.life * 0.55})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  loop() {
    if (this.visible) this.render();
    requestAnimationFrame(() => this.loop());
  }
}
