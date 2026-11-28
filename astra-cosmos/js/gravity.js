/**
 * 星穹 · ASTRA — 牛顿万有引力彗星弹弓沙盒 (Gravity Slingshot Sandbox)
 * 按住鼠标向后拉动弹出虚线预测轨迹并松手发射拖尾彗星，严格按 F = G*M/r^2 运算，
 * 支持单恒星 / 双星共舞系统切换与一键发射星群。
 */

const G = 1650;
const SOFTENING = 380;

export class GravitySandbox {
  constructor() {
    this.canvas = document.getElementById('gravity-canvas');
    this.ctx = this.canvas?.getContext('2d');
    this.statusEl = document.getElementById('gravity-status');

    this.w = 0;
    this.h = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.binaryMode = false;
    this.t = 0;
    this.comets = [];
    this.drag = { active: false, sx: 0, sy: 0, cx: 0, cy: 0 };
    this.visible = true;

    this.init();
  }

  getAttractors(time = this.t) {
    const cx = this.w / 2;
    const cy = this.h / 2;
    if (!this.binaryMode) {
      return [{ x: cx, y: cy, mass: 1.15, r: 15, color: '#F6E2B3' }];
    }
    const sep = Math.min(this.w, this.h) * 0.15;
    const a = time * 0.55;
    return [
      { x: cx + Math.cos(a) * sep, y: cy + Math.sin(a) * sep, mass: 0.72, r: 11, color: '#EBD09B' },
      { x: cx - Math.cos(a) * sep, y: cy - Math.sin(a) * sep, mass: 0.72, r: 11, color: '#8BC4EE' },
    ];
  }

  seedInitialComets() {
    this.comets = [];
    const cx = this.w / 2;
    const cy = this.h / 2;
    const palette = ['#F4EFE4', '#D4AF6A', '#7FC4F5'];
    const presets = [
      { dx: 0, dy: -115, vx: 3.7, vy: 0.25 },
      { dx: 155, dy: 25, vx: -0.35, vy: -3.2 },
      { dx: -130, dy: 80, vx: 1.9, vy: 2.55 },
    ];
    presets.forEach((p, i) => {
      this.comets.push({
        x: cx + p.dx,
        y: cy + p.dy,
        vx: p.vx,
        vy: p.vy,
        color: palette[i % palette.length],
        trail: [],
      });
    });
    this.updateStatus();
  }

  spawnSwarm(count = 5) {
    const palette = ['#F4EFE4', '#EBD09B', '#7FC4F5', '#F0A47A'];
    const cx = this.w / 2;
    const cy = this.h / 2;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 95 + Math.random() * 95;
      const spd = Math.sqrt((G * 1.1) / dist) * (0.85 + Math.random() * 0.26);
      this.comets.push({
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist,
        vx: -Math.sin(ang) * spd,
        vy: Math.cos(ang) * spd,
        color: palette[i % palette.length],
        trail: [],
      });
    }
    if (this.comets.length > 24) this.comets = this.comets.slice(-24);
    this.updateStatus();
  }

  updateStatus() {
    if (this.statusEl) {
      const sys = this.binaryMode ? 'BINARY STARS' : 'SINGLE STAR';
      this.statusEl.textContent = `${sys} // ACTIVE BODIES: ${String(this.comets.length).padStart(2, '0')}`;
    }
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
      if (this.comets.length === 0) this.seedInitialComets();
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.drag = { active: true, sx: x, sy: y, cx: x, cy: y };
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        if (!this.drag.active) return;
        const rect = this.canvas.getBoundingClientRect();
        this.drag.cx = e.clientX - rect.left;
        this.drag.cy = e.clientY - rect.top;
      },
      { passive: true }
    );

    window.addEventListener('pointerup', () => {
      if (!this.drag.active) return;
      const vx = (this.drag.sx - this.drag.cx) * 0.052;
      const vy = (this.drag.sy - this.drag.cy) * 0.052;
      const colors = ['#EBD09B', '#7FC4F5', '#F4EFE4', '#F0A47A'];
      this.comets.push({
        x: this.drag.sx,
        y: this.drag.sy,
        vx: Math.hypot(vx, vy) < 0.35 ? 2.4 : vx,
        vy: Math.hypot(vx, vy) < 0.35 ? -1.4 : vy,
        color: colors[this.comets.length % colors.length],
        trail: [],
      });
      if (this.comets.length > 24) this.comets.shift();
      this.drag.active = false;
      this.updateStatus();
    });

    const singleBtn = document.getElementById('grav-single');
    const binaryBtn = document.getElementById('grav-binary');
    singleBtn?.addEventListener('click', () => {
      this.binaryMode = false;
      singleBtn.classList.add('is-active');
      binaryBtn?.classList.remove('is-active');
      this.updateStatus();
    });
    binaryBtn?.addEventListener('click', () => {
      this.binaryMode = true;
      binaryBtn.classList.add('is-active');
      singleBtn?.classList.remove('is-active');
      this.updateStatus();
    });

    document.getElementById('grav-swarm')?.addEventListener('click', () => this.spawnSwarm(5));
    document.getElementById('grav-clear')?.addEventListener('click', () => {
      this.comets = [];
      this.updateStatus();
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
      });
      io.observe(this.canvas);
    }

    this.loop();
  }

  stepPhysics(body, attractors) {
    let ax = 0;
    let ay = 0;
    for (const s of attractors) {
      const dx = s.x - body.x;
      const dy = s.y - body.y;
      const distSq = dx * dx + dy * dy + SOFTENING;
      const force = (G * s.mass) / distSq;
      const dist = Math.sqrt(distSq);
      ax += (force * dx) / dist;
      ay += (force * dy) / dist;
    }
    body.vx += ax * 0.16;
    body.vy += ay * 0.16;
    body.x += body.vx;
    body.y += body.vy;
  }

  drawTrajectoryPreview(attractors) {
    if (!this.drag.active) return;
    const ctx = this.ctx;
    const vx = (this.drag.sx - this.drag.cx) * 0.052;
    const vy = (this.drag.sy - this.drag.cy) * 0.052;

    // 弹弓拉线
    ctx.strokeStyle = 'rgba(235, 208, 155, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(this.drag.sx, this.drag.sy);
    ctx.lineTo(this.drag.cx, this.drag.cy);
    ctx.stroke();

    // 模拟未来 42 步引力预测虚线轨迹
    const ghost = { x: this.drag.sx, y: this.drag.sy, vx, vy };
    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = 'rgba(139, 196, 238, 0.72)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(ghost.x, ghost.y);
    for (let i = 0; i < 42; i++) {
      this.stepPhysics(ghost, attractors);
      ctx.lineTo(ghost.x, ghost.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  render() {
    if (!this.ctx) return;
    this.t += 0.018;
    const ctx = this.ctx;

    ctx.fillStyle = 'rgba(5, 8, 16, 0.34)';
    ctx.fillRect(0, 0, this.w, this.h);

    const attractors = this.getAttractors();

    // 中心恒星绘制
    for (const s of attractors) {
      const glow = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r * 3.4);
      glow.addColorStop(0, '#FFFFFF');
      glow.addColorStop(0.28, s.color);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 彗星更新与璀璨尾迹渲染
    for (let i = this.comets.length - 1; i >= 0; i--) {
      const c = this.comets[i];
      this.stepPhysics(c, attractors);
      c.trail.push({ x: c.x, y: c.y });
      if (c.trail.length > 46) c.trail.shift();

      // 越界过远清理
      if (c.x < -300 || c.x > this.w + 300 || c.y < -300 || c.y > this.h + 300) {
        this.comets.splice(i, 1);
        this.updateStatus();
        continue;
      }

      if (c.trail.length > 1) {
        for (let k = 1; k < c.trail.length; k++) {
          const ratio = k / c.trail.length;
          ctx.strokeStyle = c.color;
          ctx.globalAlpha = ratio * 0.72;
          ctx.lineWidth = ratio * 2.4;
          ctx.beginPath();
          ctx.moveTo(c.trail[k - 1].x, c.trail[k - 1].y);
          ctx.lineTo(c.trail[k].x, c.trail[k].y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    this.drawTrajectoryPreview(attractors);
  }

  loop() {
    if (this.visible) this.render();
    requestAnimationFrame(() => this.loop());
  }
}
