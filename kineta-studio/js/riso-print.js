/**
 * 幕 05 · RISO PRINT LAB（孔版暖白 · Risograph 三色丝网叠印台）
 * 真实半调网点油墨 + multiply 正片叠底混色 + 直接按住拖拽色版 + 一键导出高清 PNG 海报
 */
(function () {
  window.KinetaEngines = window.KinetaEngines || {};

  class RisoPrintEngine {
    constructor(canvas, hudEl) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.hudEl = hudEl;

      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.active = false;
      this.rafId = null;

      this.activePlate = 'cyan'; // cyan | magenta | yellow
      this.edition = 0; // 0: 日蚀与弧 | 1: 建筑阶梯 | 2: 瞳环视界

      // 三块独立油墨印版当前与目标偏移量（实现丝滑错位手感）
      this.plates = {
        cyan: { ox: -14, oy: -8, tx: -14, ty: -8, color: '#0078FF', angle: 15 },
        magenta: { ox: 18, oy: -10, tx: 18, ty: -10, color: '#FF2E88', angle: 45 },
        yellow: { ox: -6, oy: 16, tx: -6, ty: 16, color: '#FFD400', angle: 75 },
      };

      this.dragging = false;
      this.dragStart = { x: 0, y: 0, ox: 0, oy: 0 };

      this.paperPattern = null;
      this.inkPatterns = {};

      this.buildTextures();
      this.bindEvents();
    }

    buildTextures() {
      // 1. 细腻暖白版画纸纤维底纹
      const pc = document.createElement('canvas');
      pc.width = 128;
      pc.height = 128;
      const pctx = pc.getContext('2d');
      pctx.fillStyle = '#F3F1EC';
      pctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 420; i++) {
        const x = Math.random() * 128;
        const y = Math.random() * 128;
        const alpha = Math.random() * 0.055;
        pctx.fillStyle = Math.random() > 0.5 ? `rgba(11,11,13,${alpha})` : `rgba(170,150,120,${alpha})`;
        pctx.fillRect(x, y, 1.5, 1.5);
      }
      this.paperPattern = this.ctx.createPattern(pc, 'repeat');

      // 2. 青 / 品红 / 黄 三色半调网点油墨纹理（真实 Risograph 颗粒感）
      const makeHalftone = (hex, dotRadius) => {
        const hc = document.createElement('canvas');
        hc.width = 10;
        hc.height = 10;
        const hctx = hc.getContext('2d');
        // 柔和底墨 + 锐利半调网点
        hctx.fillStyle = hex;
        hctx.globalAlpha = 0.78;
        hctx.fillRect(0, 0, 10, 10);

        hctx.globalAlpha = 0.96;
        hctx.beginPath();
        hctx.arc(3, 3, dotRadius, 0, Math.PI * 2);
        hctx.arc(8, 8, dotRadius * 0.92, 0, Math.PI * 2);
        hctx.fill();

        // 微小纸孔透白模拟豆油孔版质感
        hctx.fillStyle = '#F3F1EC';
        hctx.globalAlpha = 0.16;
        hctx.fillRect(1, 7, 1.4, 1.4);
        hctx.fillRect(6, 2, 1.2, 1.2);
        return this.ctx.createPattern(hc, 'repeat');
      };

      this.inkPatterns.cyan = makeHalftone('#0078FF', 2.4);
      this.inkPatterns.magenta = makeHalftone('#FF2E88', 2.4);
      this.inkPatterns.yellow = makeHalftone('#FFD400', 2.5);
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(rect.width * this.dpr);
      this.canvas.height = Math.round(rect.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.active) this.render();
    }

    bindEvents() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };

      this.canvas.addEventListener('pointerdown', (e) => {
        const p = getPos(e);
        const plate = this.plates[this.activePlate];
        this.dragging = true;
        this.dragStart = { x: p.x, y: p.y, ox: plate.tx, oy: plate.ty };
        this.canvas.setPointerCapture(e.pointerId);
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (!this.dragging) return;
        const p = getPos(e);
        const plate = this.plates[this.activePlate];
        const limit = 140;
        plate.tx = Math.max(-limit, Math.min(limit, this.dragStart.ox + (p.x - this.dragStart.x)));
        plate.ty = Math.max(-limit, Math.min(limit, this.dragStart.oy + (p.y - this.dragStart.y)));
      });

      const stopDrag = () => {
        this.dragging = false;
      };
      this.canvas.addEventListener('pointerup', stopDrag);
      this.canvas.addEventListener('pointercancel', stopDrag);

      document.querySelectorAll('[data-riso-plate]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-riso-plate]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          this.activePlate = btn.dataset.risoPlate;
        });
      });

      document.querySelectorAll('[data-riso-edition]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-riso-edition]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          this.edition = Number(btn.dataset.risoEdition);
        });
      });

      const misalignBtn = document.getElementById('btn-riso-misalign');
      if (misalignBtn) {
        misalignBtn.addEventListener('click', () => {
          const rand = () => Math.round((Math.random() - 0.5) * 96);
          this.plates.cyan.tx = rand();
          this.plates.cyan.ty = rand();
          this.plates.magenta.tx = rand();
          this.plates.magenta.ty = rand();
          this.plates.yellow.tx = rand();
          this.plates.yellow.ty = rand();
        });
      }

      const resetBtn = document.getElementById('btn-riso-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          ['cyan', 'magenta', 'yellow'].forEach((k) => {
            this.plates[k].tx = 0;
            this.plates[k].ty = 0;
          });
        });
      }

      const exportBtn = document.getElementById('btn-riso-export');
      if (exportBtn) {
        exportBtn.addEventListener('click', () => this.exportPosterPNG());
      }
    }

    /**
     * 在给定坐标系中绘制某一种色版的原创包豪斯几何版画图形
     */
    drawPlateGeometry(ctx, key, cx, cy, unit, fillStyle) {
      ctx.save();
      ctx.fillStyle = fillStyle;
      ctx.strokeStyle = fillStyle;

      if (this.edition === 0) {
        // 构图 I · 日蚀与弧 (BAUHAUS ECLIPSE)
        if (key === 'cyan') {
          // 左侧大圆与右下竖排粗柱
          ctx.beginPath();
          ctx.arc(cx - unit * 0.24, cy - unit * 0.06, unit * 0.44, 0, Math.PI * 2);
          ctx.fill();

          for (let i = 0; i < 4; i++) {
            ctx.fillRect(cx + unit * (0.28 + i * 0.14), cy + unit * 0.08, unit * 0.08, unit * 0.52);
          }
        } else if (key === 'magenta') {
          // 右侧大圆弧切面 + 左下巨型直角三角
          ctx.beginPath();
          ctx.arc(cx + unit * 0.2, cy - unit * 0.12, unit * 0.42, -Math.PI * 0.5, Math.PI * 0.78);
          ctx.lineTo(cx + unit * 0.2, cy - unit * 0.12);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(cx - unit * 0.72, cy + unit * 0.6);
          ctx.lineTo(cx - unit * 0.08, cy + unit * 0.6);
          ctx.lineTo(cx - unit * 0.72, cy + unit * 0.06);
          ctx.closePath();
          ctx.fill();
        } else {
          // 明黄中心大矩形拱门 + 顶部实心日轮
          ctx.fillRect(cx - unit * 0.46, cy + unit * 0.02, unit * 0.92, unit * 0.58);
          ctx.beginPath();
          ctx.arc(cx + unit * 0.04, cy - unit * 0.42, unit * 0.22, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (this.edition === 1) {
        // 构图 II · 建筑阶梯 (SWISS STAIRS)
        if (key === 'cyan') {
          for (let i = 0; i < 5; i++) {
            const w = unit * (1.28 - i * 0.22);
            ctx.fillRect(cx - unit * 0.64, cy + unit * (0.42 - i * 0.21), w, unit * 0.16);
          }
        } else if (key === 'magenta') {
          ctx.beginPath();
          ctx.arc(cx + unit * 0.26, cy - unit * 0.26, unit * 0.34, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(cx - unit * 0.64, cy - unit * 0.62, unit * 0.42, unit * 1.2);
        } else {
          ctx.beginPath();
          ctx.moveTo(cx - unit * 0.64, cy + unit * 0.6);
          ctx.lineTo(cx + unit * 0.68, cy - unit * 0.56);
          ctx.lineTo(cx + unit * 0.68, cy + unit * 0.6);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        // 构图 III · 瞳环视界 (OPTICAL EYE)
        if (key === 'cyan') {
          ctx.beginPath();
          ctx.moveTo(cx - unit * 0.84, cy);
          ctx.quadraticCurveTo(cx, cy - unit * 0.72, cx + unit * 0.84, cy);
          ctx.quadraticCurveTo(cx, cy + unit * 0.72, cx - unit * 0.84, cy);
          ctx.closePath();
          ctx.fill();
        } else if (key === 'magenta') {
          ctx.lineWidth = unit * 0.14;
          ctx.beginPath();
          ctx.arc(cx, cy, unit * 0.42, 0, Math.PI * 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(cx, cy, unit * 0.18, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // 贯穿视界的斜切双粗带与双太阳点
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-0.34);
          ctx.fillRect(-unit * 0.88, -unit * 0.28, unit * 1.76, unit * 0.16);
          ctx.fillRect(-unit * 0.88, unit * 0.12, unit * 1.76, unit * 0.16);
          ctx.restore();
        }
      }

      ctx.restore();
    }

    drawRegistrationMarks(ctx, x, y, w, h, plates, scale = 1) {
      const corners = [
        [x + 22 * scale, y + 22 * scale],
        [x + w - 22 * scale, y + 22 * scale],
        [x + 22 * scale, y + h - 22 * scale],
        [x + w - 22 * scale, y + h - 22 * scale],
      ];

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.lineWidth = 1.6 * scale;

      for (const [key, plate] of Object.entries(plates)) {
        ctx.strokeStyle = plate.color;
        const dx = plate.ox * 0.22 * scale;
        const dy = plate.oy * 0.22 * scale;
        for (const [cx, cy] of corners) {
          const px = cx + dx;
          const py = cy + dy;
          const r = 7 * scale;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.moveTo(px - r * 1.7, py);
          ctx.lineTo(px + r * 1.7, py);
          ctx.moveTo(px, py - r * 1.7);
          ctx.lineTo(px, py + r * 1.7);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    renderSceneToContext(ctx, w, h, exportMode = false) {
      // 展开动画首帧画布极窄时跳过绘制，防止半径负值异常
      if (w < 160 || h < 120) return;

      // 版画背景底
      ctx.fillStyle = exportMode ? '#F3F1EC' : (this.paperPattern || '#F3F1EC');
      ctx.fillRect(0, 0, w, h);

      // 中央画框海报纸片区域
      const marginX = Math.max(36, w * 0.08);
      const marginY = Math.max(26, h * 0.07);
      const cardW = Math.max(80, w - marginX * 2);
      const cardH = Math.max(80, h - marginY * 2);

      // 锐利瑞士黑框与硬阴影（无模糊）
      ctx.fillStyle = '#0B0B0D';
      ctx.fillRect(marginX + 8, marginY + 8, cardW, cardH);

      ctx.fillStyle = this.paperPattern || '#F3F1EC';
      ctx.fillRect(marginX, marginY, cardW, cardH);
      ctx.strokeStyle = '#0B0B0D';
      ctx.lineWidth = exportMode ? 4 : 2.2;
      ctx.strokeRect(marginX, marginY, cardW, cardH);

      // 裁切至版画纸内部绘制三色 multiply 油墨层
      ctx.save();
      ctx.beginPath();
      ctx.rect(marginX + 2, marginY + 2, cardW - 4, cardH - 4);
      ctx.clip();

      const cx = marginX + cardW / 2;
      const cy = marginY + cardH * 0.47;
      const unit = Math.max(16, Math.min(cardW, cardH) * 0.46);
      const offsetScale = exportMode ? w / (this.width || w) : 1;

      ctx.globalCompositeOperation = 'multiply';
      ['yellow', 'cyan', 'magenta'].forEach((key) => {
        const p = this.plates[key];
        const fill = exportMode ? p.color : (this.inkPatterns[key] || p.color);
        ctx.save();
        ctx.translate(p.ox * offsetScale, p.oy * offsetScale);
        this.drawPlateGeometry(ctx, key, cx, cy, unit, fill);
        ctx.restore();
      });

      // 印刷厂四角彩色套准十字标（随错位自然分离）
      this.drawRegistrationMarks(ctx, marginX, marginY, cardW, cardH, this.plates, exportMode ? 1.5 : 1);

      // 底部版画签名版号条（内缩避开左右下角彩色套准十字线）
      const labelInset = exportMode ? 96 : 64;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#0B0B0D';
      ctx.font = `800 ${Math.round(Math.max(11, cardW * 0.0145))}px "Syne", "Space Grotesk", sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(`KINETA RISOGRAPH · EDITION 0${this.edition + 1}`, marginX + labelInset, marginY + cardH - 18);

      ctx.textAlign = 'right';
      ctx.fillText(
        `C(${Math.round(this.plates.cyan.ox)},${Math.round(this.plates.cyan.oy)})  M(${Math.round(this.plates.magenta.ox)},${Math.round(this.plates.magenta.oy)})  Y(${Math.round(this.plates.yellow.ox)},${Math.round(this.plates.yellow.oy)})`,
        marginX + cardW - labelInset,
        marginY + cardH - 18
      );

      ctx.restore();
    }

    exportPosterPNG() {
      const exp = document.createElement('canvas');
      exp.width = 1600;
      exp.height = 1200;
      const ectx = exp.getContext('2d');
      this.renderSceneToContext(ectx, 1600, 1200, true);

      const link = document.createElement('a');
      link.download = `kineta-risograph-edition-0${this.edition + 1}.png`;
      link.href = exp.toDataURL('image/png');
      link.click();
    }

    render() {
      // 丝滑阻尼追踪偏移量
      ['cyan', 'magenta', 'yellow'].forEach((k) => {
        const p = this.plates[k];
        p.ox += (p.tx - p.ox) * 0.2;
        p.oy += (p.ty - p.oy) * 0.2;
      });

      this.renderSceneToContext(this.ctx, this.width, this.height, false);

      if (this.hudEl) {
        const c = this.plates.cyan;
        const m = this.plates.magenta;
        const y = this.plates.yellow;
        const fmt = (n) => (Math.round(n) >= 0 ? `+${Math.round(n)}` : `${Math.round(n)}`);
        this.hudEl.textContent = `DRAG ${this.activePlate.toUpperCase()} · C ${fmt(c.ox)},${fmt(c.oy)} · M ${fmt(m.ox)},${fmt(m.oy)} · Y ${fmt(y.ox)},${fmt(y.oy)}`;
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

  window.KinetaEngines.RisoPrintEngine = RisoPrintEngine;
})();
