/**
 * 幕 03 · MOIRÉ OPTICS（酸性荧柠 · 欧普莫尔干涉仪）
 * 精密几何光栅交错叠合 + 点击钉住多重干涉波场
 */
(function () {
  window.KinetaEngines = window.KinetaEngines || {};

  const DENSITY_CFG = {
    low: { ringStep: 18, lineStep: 17, rays: 56, lw: 2.8 },
    mid: { ringStep: 12, lineStep: 11.5, rays: 88, lw: 2.1 },
    high: { ringStep: 8.5, lineStep: 8.2, rays: 128, lw: 1.55 },
  };

  class MoireOpticsEngine {
    constructor(canvas, hudEl) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.hudEl = hudEl;

      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.active = false;
      this.rafId = null;

      this.type = 'rings'; // rings | lines | rays
      this.density = 'mid'; // low | mid | high
      this.pins = [];
      this.time = 0;

      this.pointer = { x: 0, y: 0, tx: 0, ty: 0, inside: false };

      this.bindEvents();
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const first = this.width === 0;
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(rect.width * this.dpr);
      this.canvas.height = Math.round(rect.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (first) {
        this.pointer.x = this.width * 0.56;
        this.pointer.y = this.height * 0.48;
        this.pointer.tx = this.pointer.x;
        this.pointer.ty = this.pointer.y;
      }
      if (this.active) this.render();
    }

    pinCurrentLayer() {
      if (this.pins.length >= 3) {
        this.pins.shift();
      }
      this.pins.push({
        x: this.pointer.x,
        y: this.pointer.y,
        angle: this.currentAngle(),
      });
    }

    currentAngle() {
      const dx = (this.pointer.x - this.width / 2) / (this.width || 1);
      return dx * 0.42 + Math.sin(this.time * 0.65) * 0.08;
    }

    bindEvents() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };

      this.canvas.addEventListener('pointermove', (e) => {
        const p = getPos(e);
        this.pointer.tx = p.x;
        this.pointer.ty = p.y;
        this.pointer.inside = true;
      });

      this.canvas.addEventListener('pointerleave', () => {
        this.pointer.inside = false;
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        const p = getPos(e);
        this.pointer.tx = p.x;
        this.pointer.ty = p.y;
        this.pointer.x = p.x;
        this.pointer.y = p.y;
        this.pinCurrentLayer();
      });

      document.querySelectorAll('[data-moire-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-moire-type]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          this.type = btn.dataset.moireType;
        });
      });

      document.querySelectorAll('[data-moire-density]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-moire-density]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          this.density = btn.dataset.moireDensity;
        });
      });

      const pinBtn = document.getElementById('btn-moire-pin');
      if (pinBtn) {
        pinBtn.addEventListener('click', () => this.pinCurrentLayer());
      }

      const clearBtn = document.getElementById('btn-moire-clear');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          this.pins = [];
        });
      }
    }

    drawGrating(cx, cy, angle, isAccent = false) {
      const ctx = this.ctx;
      const cfg = DENSITY_CFG[this.density];
      const maxSpan = Math.hypot(this.width, this.height) * 0.92;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.strokeStyle = isAccent ? 'rgba(11, 11, 13, 0.94)' : '#0B0B0D';
      ctx.lineWidth = cfg.lw;

      if (this.type === 'rings') {
        const step = cfg.ringStep;
        ctx.beginPath();
        for (let r = step; r < maxSpan * 0.72; r += step) {
          ctx.moveTo(r, 0);
          ctx.arc(0, 0, r, 0, Math.PI * 2);
        }
        ctx.stroke();
      } else if (this.type === 'lines') {
        const step = cfg.lineStep;
        const half = maxSpan * 0.75;
        ctx.beginPath();
        for (let y = -half; y <= half; y += step) {
          ctx.moveTo(-half, y);
          ctx.lineTo(half, y);
        }
        ctx.stroke();
      } else {
        // 放射星芒光栅
        const count = cfg.rays;
        const len = maxSpan * 0.8;
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
          ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        }
        ctx.stroke();
      }

      // 中心精密光学准星
      ctx.fillStyle = '#D9FF00';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0B0B0D';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      this.time += 0.018;

      if (!this.pointer.inside) {
        // 无指针时自动沿优雅李萨如轨线产生流动莫尔干涉
        this.pointer.tx = this.width * 0.5 + Math.cos(this.time * 0.9) * Math.min(this.width * 0.16, 150);
        this.pointer.ty = this.height * 0.5 + Math.sin(this.time * 1.25) * Math.min(this.height * 0.15, 110);
      }

      this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.14;
      this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.14;

      // 酸性荧柠纯底
      ctx.fillStyle = '#D9FF00';
      ctx.fillRect(0, 0, this.width, this.height);

      // 1. 中心静态基准光栅
      this.drawGrating(this.width / 2, this.height / 2, 0, false);

      // 2. 已钉住的叠加光栅层
      for (const pin of this.pins) {
        this.drawGrating(pin.x, pin.y, pin.angle, true);
      }

      // 3. 实时追踪指针的动态干涉光栅
      const liveAngle = this.currentAngle();
      this.drawGrating(this.pointer.x, this.pointer.y, liveAngle, true);

      // 绘制各层之间极简建筑连线
      if (this.pins.length > 0) {
        ctx.save();
        ctx.strokeStyle = '#FF3B1D';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(this.width / 2, this.height / 2);
        for (const pin of this.pins) {
          ctx.lineTo(pin.x, pin.y);
        }
        ctx.lineTo(this.pointer.x, this.pointer.y);
        ctx.stroke();
        ctx.restore();
      }

      if (this.hudEl) {
        const deg = ((liveAngle * 180) / Math.PI).toFixed(1);
        this.hudEl.textContent = `LAYERS 0${2 + this.pins.length} · PINS 0${this.pins.length} · θ ${deg}°`;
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

  window.KinetaEngines.MoireOpticsEngine = MoireOpticsEngine;
})();
