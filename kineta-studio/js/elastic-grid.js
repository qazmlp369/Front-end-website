/**
 * 幕 01 · ELASTIC GRID（国际朱橙 · 弹性张力建筑网格）
 * 阻尼弹簧质点格阵 + 透视建筑色块形变 + 点击震荡冲击波
 */
(function () {
  window.KinetaEngines = window.KinetaEngines || {};

  class ElasticGridEngine {
    constructor(canvas, hudEl) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.hudEl = hudEl;

      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.active = false;
      this.rafId = null;

      this.cols = 15;
      this.rows = 10;
      this.layout = 'ortho'; // ortho | radial | diagonal
      this.forceMode = 'attract'; // attract | repel
      this.nodes = [];
      this.blocks = [];
      this.waves = [];
      this.time = 0;

      this.pointer = { x: -9999, y: -9999, vx: 0, vy: 0, inside: false };

      this.initNodes();
      this.shuffleBlocks();
      this.bindEvents();
    }

    initNodes() {
      this.nodes = [];
      for (let r = 0; r <= this.rows; r++) {
        for (let c = 0; c <= this.cols; c++) {
          this.nodes.push({
            r,
            c,
            x: 0,
            y: 0,
            restX: 0,
            restY: 0,
            vx: 0,
            vy: 0,
          });
        }
      }
      this.computeTargets(true);
    }

    shuffleBlocks() {
      // 精选 12~16 个瑞士建筑透视色块（纯黑 / 暖白 / 斜纹）
      this.blocks = [];
      const used = new Set();
      const styles = ['black', 'black', 'black', 'white', 'hatch', 'hatch'];
      const count = 16;
      for (let i = 0; i < count; i++) {
        const c = 1 + Math.floor(Math.random() * (this.cols - 2));
        const r = 1 + Math.floor(Math.random() * (this.rows - 2));
        const key = `${c}-${r}`;
        if (used.has(key)) continue;
        used.add(key);
        this.blocks.push({
          c,
          r,
          style: styles[i % styles.length],
        });
      }
    }

    computeTargets(snap = false) {
      if (!this.width || !this.height) return;
      const padX = Math.max(46, this.width * 0.065);
      const padY = Math.max(38, this.height * 0.08);
      const innerW = this.width - padX * 2;
      const innerH = this.height - padY * 2;
      const cx = this.width / 2;
      const cy = this.height / 2;
      const maxR = Math.min(innerW, innerH) * 0.49;

      for (const n of this.nodes) {
        const u = n.c / this.cols;
        const v = n.r / this.rows;
        let tx = 0;
        let ty = 0;

        if (this.layout === 'ortho') {
          tx = padX + u * innerW;
          ty = padY + v * innerH;
        } else if (this.layout === 'radial') {
          const ring = 0.14 + v * 0.86;
          const angle = u * Math.PI * 2 - Math.PI / 2;
          tx = cx + Math.cos(angle) * maxR * ring;
          ty = cy + Math.sin(angle) * maxR * ring;
        } else {
          // 瑞士斜交建筑格
          const shear = (v - 0.5) * innerW * 0.24;
          tx = padX + u * innerW * 0.84 + innerW * 0.08 + shear;
          ty = padY + v * innerH;
        }

        n.restX = tx;
        n.restY = ty;
        if (snap) {
          n.x = tx;
          n.y = ty;
          n.vx = 0;
          n.vy = 0;
        }
      }
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const prevEmpty = this.width === 0;
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(rect.width * this.dpr);
      this.canvas.height = Math.round(rect.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.computeTargets(prevEmpty);
      if (this.active) this.render();
    }

    triggerWave(x, y, strength = 22) {
      this.waves.push({
        x,
        y,
        r: 10,
        maxR: Math.hypot(this.width, this.height) * 0.78,
        speed: 14,
        strength,
        alpha: 1,
      });

      // 立即给近场节点一次爆发速度
      for (const n of this.nodes) {
        const dx = n.x - x;
        const dy = n.y - y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 260) {
          const factor = (1 - dist / 260) * strength;
          n.vx += (dx / dist) * factor;
          n.vy += (dy / dist) * factor;
        }
      }
    }

    bindEvents() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };

      this.canvas.addEventListener('pointermove', (e) => {
        const p = getPos(e);
        this.pointer.vx = p.x - this.pointer.x;
        this.pointer.vy = p.y - this.pointer.y;
        this.pointer.x = p.x;
        this.pointer.y = p.y;
        this.pointer.inside = true;
      });

      this.canvas.addEventListener('pointerleave', () => {
        this.pointer.inside = false;
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        const p = getPos(e);
        this.pointer.x = p.x;
        this.pointer.y = p.y;
        this.triggerWave(p.x, p.y, 26);
      });

      document.querySelectorAll('[data-grid-layout]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-grid-layout]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          this.layout = btn.dataset.gridLayout;
          this.computeTargets(false);
          this.triggerWave(this.width / 2, this.height / 2, 16);
        });
      });

      document.querySelectorAll('[data-grid-force]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-grid-force]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          this.forceMode = btn.dataset.gridForce;
        });
      });

      const pulseBtn = document.getElementById('btn-grid-pulse');
      if (pulseBtn) {
        pulseBtn.addEventListener('click', () => {
          this.triggerWave(this.width / 2, this.height / 2, 32);
        });
      }

      const shuffleBtn = document.getElementById('btn-grid-shuffle');
      if (shuffleBtn) {
        shuffleBtn.addEventListener('click', () => {
          this.shuffleBlocks();
          this.triggerWave(this.width * (0.3 + Math.random() * 0.4), this.height * 0.5, 18);
        });
      }
    }

    update() {
      this.time += 0.022;
      const stiffness = 0.088;
      const damping = 0.84;
      const influenceR = Math.min(this.width, this.height) * 0.34;
      const sign = this.forceMode === 'attract' ? -1 : 1;

      // 更新冲击波
      for (let i = this.waves.length - 1; i >= 0; i--) {
        const w = this.waves[i];
        w.r += w.speed;
        w.alpha = Math.max(0, 1 - w.r / w.maxR);

        for (const n of this.nodes) {
          const dx = n.x - w.x;
          const dy = n.y - w.y;
          const dist = Math.hypot(dx, dy) || 1;
          const band = Math.abs(dist - w.r);
          if (band < 42) {
            const push = (1 - band / 42) * w.alpha * 3.8;
            n.vx += (dx / dist) * push;
            n.vy += (dy / dist) * push;
          }
        }

        if (w.r >= w.maxR) this.waves.splice(i, 1);
      }

      let maxDisp = 0;

      for (const n of this.nodes) {
        // 微弱有机呼吸暗流，让静止态也保持生命力
        const breathX = Math.sin(this.time + n.r * 0.42 + n.c * 0.25) * 2.2;
        const breathY = Math.cos(this.time * 0.85 + n.c * 0.38) * 2.2;

        const fx = (n.restX + breathX - n.x) * stiffness;
        const fy = (n.restY + breathY - n.y) * stiffness;
        n.vx += fx;
        n.vy += fy;

        if (this.pointer.inside) {
          const dx = n.x - this.pointer.x;
          const dy = n.y - this.pointer.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < influenceR) {
            const ratio = 1 - dist / influenceR;
            const force = ratio * ratio * 8.6 * sign;
            n.vx += (dx / dist) * force;
            n.vy += (dy / dist) * force;
          }
        }

        n.vx *= damping;
        n.vy *= damping;
        n.x += n.vx;
        n.y += n.vy;

        const d = Math.hypot(n.x - n.restX, n.y - n.restY);
        if (d > maxDisp) maxDisp = d;
      }

      if (this.hudEl) {
        const tension = (1 + maxDisp / 45).toFixed(2);
        this.hudEl.textContent = `NODES ${this.nodes.length} · ${this.layout.toUpperCase()} · TENSION ${tension}`;
      }
    }

    getNode(c, r) {
      return this.nodes[r * (this.cols + 1) + c];
    }

    drawHatchQuad(p0, p1, p2, p3) {
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = 'rgba(11, 11, 13, 0.12)';
      ctx.fill();

      ctx.strokeStyle = '#0B0B0D';
      ctx.lineWidth = 1.6;
      const steps = 6;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const ax = p0.x + (p1.x - p0.x) * t;
        const ay = p0.y + (p1.y - p0.y) * t;
        const bx = p3.x + (p2.x - p3.x) * t;
        const by = p3.y + (p2.y - p3.y) * t;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // 国际朱橙底色
      ctx.fillStyle = '#FF3B1D';
      ctx.fillRect(0, 0, this.width, this.height);

      // 背景巨幅瑞士水标大字（低透明建筑底纹）
      ctx.save();
      ctx.fillStyle = 'rgba(11, 11, 13, 0.065)';
      ctx.font = `800 ${Math.min(this.width * 0.24, 240)}px "Syne", "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GRID 01', this.width / 2, this.height / 2);
      ctx.restore();

      // 1. 绘制随网格变形的透视建筑色块
      for (const blk of this.blocks) {
        const p0 = this.getNode(blk.c, blk.r);
        const p1 = this.getNode(blk.c + 1, blk.r);
        const p2 = this.getNode(blk.c + 1, blk.r + 1);
        const p3 = this.getNode(blk.c, blk.r + 1);

        if (blk.style === 'hatch') {
          this.drawHatchQuad(p0, p1, p2, p3);
        } else {
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.closePath();
          ctx.fillStyle = blk.style === 'black' ? '#0B0B0D' : '#F3F1EC';
          ctx.fill();
        }
      }

      // 2. 绘制横向与纵向弹性经纬线
      ctx.strokeStyle = '#0B0B0D';
      ctx.lineWidth = 1.8;

      for (let r = 0; r <= this.rows; r++) {
        ctx.beginPath();
        for (let c = 0; c <= this.cols; c++) {
          const n = this.getNode(c, r);
          if (c === 0) ctx.moveTo(n.x, n.y);
          else ctx.lineTo(n.x, n.y);
        }
        ctx.stroke();
      }

      for (let c = 0; c <= this.cols; c++) {
        ctx.beginPath();
        for (let r = 0; r <= this.rows; r++) {
          const n = this.getNode(c, r);
          if (r === 0) ctx.moveTo(n.x, n.y);
          else ctx.lineTo(n.x, n.y);
        }
        ctx.stroke();
      }

      // 3. 绘制交点建筑铆钉圆点（受牵引越强点越亮大）
      for (const n of this.nodes) {
        const disp = Math.hypot(n.x - n.restX, n.y - n.restY);
        if (disp > 6 || (n.c % 3 === 0 && n.r % 2 === 0)) {
          const rad = Math.min(5.5, 2.2 + disp * 0.08);
          ctx.beginPath();
          ctx.arc(n.x, n.y, rad, 0, Math.PI * 2);
          ctx.fillStyle = disp > 18 ? '#F3F1EC' : '#0B0B0D';
          ctx.fill();
        }
      }

      // 4. 绘制扩散中的双环冲击波
      for (const w of this.waves) {
        ctx.save();
        ctx.strokeStyle = `rgba(243, 241, 236, ${w.alpha * 0.9})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(11, 11, 13, ${w.alpha * 0.7})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w.x, w.y, Math.max(0, w.r - 12), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. 绘制指针建筑十字靶心
      if (this.pointer.inside) {
        const { x, y } = this.pointer;
        ctx.save();
        ctx.strokeStyle = '#F3F1EC';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 32, y);
        ctx.lineTo(x + 32, y);
        ctx.moveTo(x, y - 32);
        ctx.lineTo(x, y + 32);
        ctx.stroke();
        ctx.restore();
      }
    }

    start() {
      if (this.active) return;
      this.active = true;
      this.resize();
      const loop = () => {
        if (!this.active) return;
        this.update();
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

  window.KinetaEngines.ElasticGridEngine = ElasticGridEngine;
})();
