/**
 * 星穹 · ASTRA — 首屏深空星尘场 × 亲手连星成座引擎 (Constellation Weaver)
 * 支持：多色温星等微星呼吸、光标引力星网、点击夜空亲手连星绘出自定义星座、一键流星雨。
 */

export class ConstellationStarfield {
  constructor(canvas, { onUpdate } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onUpdate = onUpdate;

    this.w = 0;
    this.h = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.theme = 'observatory';

    this.stars = [];
    this.meteors = [];
    this.customNodes = []; // 用户点击连线的自定义星座点
    this.pointer = { x: -999, y: -999, active: false };
    this.t = 0;
    this.visible = true;

    this.resize();
    this.bindEvents();
    this.loop();
  }

  setTheme(name) {
    this.theme = name === 'atlas' ? 'atlas' : 'observatory';
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.w = Math.max(1, rect.width);
    this.h = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.seedStars();
  }

  seedStars() {
    this.stars = [];
    const palette = ['#F4EFE4', '#D4AF6A', '#9AC7EA', '#FFFFFF'];
    const count = Math.min(185, Math.max(95, Math.floor((this.w * this.h) / 7200)));
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: 0.7 + Math.random() * 1.65,
        baseAlpha: 0.25 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.025,
        vx: (Math.random() - 0.5) * 0.09,
        vy: (Math.random() - 0.5) * 0.06,
        color: palette[i % palette.length],
      });
    }
  }

  triggerMeteorShower(count = 6) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const startX = this.w * (0.25 + Math.random() * 0.75);
        const startY = this.h * (Math.random() * 0.35);
        this.meteors.push({
          x: startX,
          y: startY,
          vx: -(6 + Math.random() * 5),
          vy: 2.8 + Math.random() * 2.4,
          len: 75 + Math.random() * 65,
          life: 1,
        });
      }, i * 190);
    }
  }

  clearConstellation() {
    this.customNodes = [];
    this.emitMetrics();
  }

  emitMetrics() {
    const nx = this.pointer.active ? this.pointer.x / this.w : 0.52;
    const ny = this.pointer.active ? this.pointer.y / this.h : 0.44;
    const raH = Math.floor(nx * 24);
    const raM = Math.floor((nx * 24 - raH) * 60);
    const decDeg = Math.round((0.5 - ny) * 160);
    const sign = decDeg >= 0 ? '+' : '-';

    this.onUpdate?.({
      ra: `${String(raH).padStart(2, '0')}h ${String(raM).padStart(2, '0')}m`,
      dec: `${sign}${String(Math.abs(decDeg)).padStart(2, '0')}°`,
      nodes: this.customNodes.length,
    });
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });

    this.canvas.addEventListener(
      'pointermove',
      (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = e.clientX - rect.left;
        this.pointer.y = e.clientY - rect.top;
        this.pointer.active = true;
        this.emitMetrics();
      },
      { passive: true }
    );

    this.canvas.addEventListener('pointerleave', () => {
      this.pointer.active = false;
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // 优先吸附 36px 内的现有星辰，否则点亮一颗新金星
      let snap = null;
      let minD = 36;
      for (const s of this.stars) {
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < minD) {
          minD = d;
          snap = s;
        }
      }
      const node = snap ? { x: snap.x, y: snap.y } : { x, y };
      this.customNodes.push(node);
      if (this.customNodes.length > 18) this.customNodes.shift();
      this.emitMetrics();
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
      });
      io.observe(this.canvas);
    }
  }

  render() {
    this.t += 0.016;
    const ctx = this.ctx;
    const isAtlas = this.theme === 'atlas';

    // 深空背景渐变
    const bg = ctx.createRadialGradient(
      this.w * 0.65,
      this.h * 0.35,
      30,
      this.w * 0.5,
      this.h * 0.5,
      Math.max(this.w, this.h) * 0.85
    );
    if (isAtlas) {
      bg.addColorStop(0, '#1B3156');
      bg.addColorStop(1, '#0F1C34');
    } else {
      bg.addColorStop(0, '#111B33');
      bg.addColorStop(1, '#060911');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.w, this.h);

    // 淡金天球赤经赤纬辅助圆弧（天文台精髓）
    ctx.save();
    ctx.strokeStyle = isAtlas ? 'rgba(230, 199, 133, 0.12)' : 'rgba(212, 175, 106, 0.08)';
    ctx.lineWidth = 1;
    const cx = this.w * 0.66;
    const cy = this.h * 0.48;
    [160, 290, 440].forEach((rad) => {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx - 460, cy);
    ctx.lineTo(cx + 460, cy);
    ctx.moveTo(cx, cy - 460);
    ctx.lineTo(cx, cy + 460);
    ctx.stroke();
    ctx.restore();

    // 绘制星辰与光标附近引力星网
    for (const s of this.stars) {
      s.x += s.vx;
      s.y += s.vy;
      if (s.x < 0) s.x = this.w;
      if (s.x > this.w) s.x = 0;
      if (s.y < 0) s.y = this.h;
      if (s.y > this.h) s.y = 0;

      const twinkle = s.baseAlpha * (0.65 + 0.35 * Math.sin(this.t * 2 + s.phase));
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (this.pointer.active) {
        const dist = Math.hypot(s.x - this.pointer.x, s.y - this.pointer.y);
        if (dist < 135) {
          ctx.globalAlpha = (1 - dist / 135) * 0.42;
          ctx.strokeStyle = '#D4AF6A';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(this.pointer.x, this.pointer.y);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    // 绘制用户亲手连出的自定义星座
    if (this.customNodes.length > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(235, 208, 155, 0.82)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      this.customNodes.forEach((n, idx) => {
        if (idx === 0) ctx.moveTo(n.x, n.y);
        else ctx.lineTo(n.x, n.y);
      });
      ctx.stroke();

      this.customNodes.forEach((n) => {
        ctx.fillStyle = '#F6E2B3';
        ctx.shadowColor = 'rgba(235, 208, 155, 0.85)';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 偶尔自发一颗安静流星
    if (Math.random() < 0.004 && this.meteors.length < 2) {
      this.triggerMeteorShower(1);
    }

    // 更新并绘制流星
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.life *= 0.965;
      if (m.life < 0.03 || m.x < -120 || m.y > this.h + 120) {
        this.meteors.splice(i, 1);
        continue;
      }
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 10, m.y - m.vy * 10);
      grad.addColorStop(0, `rgba(255, 250, 232, ${m.life.toFixed(2)})`);
      grad.addColorStop(0.4, `rgba(212, 175, 106, ${(m.life * 0.55).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(212, 175, 106, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 10, m.y - m.vy * 10);
      ctx.stroke();
    }
  }

  loop() {
    if (this.visible) this.render();
    requestAnimationFrame(() => this.loop());
  }
}
