/**
 * 瑞象 · RÙI V2 电影级实时光影与互动叠加引擎
 * 在高定博物馆实拍级国风大片之上叠加克制、丝滑的 60fps 交互特效：
 * - 全局：柔暖聚光灯追踪 + 极细缓飘金箔微尘
 * - 幕 0（醒狮）：点睛赤金爆发粒子、冲击光环与流金余韵
 * - 幕 1（锦鲤）：划水多层鎏金液态涟漪 + 落瓣金花
 * - 幕 2（敦煌）：指针牵引 3 缕轻盈半透明流金与石青柔体丝韵飘带 + 飞天花雨
 * - 幕 3（凤冠）：Cartier 珠宝级十字星芒掠光 + 掐丝金波
 * - 幕 4（灯海）：亲笔题字暖光孔明灯真实升空 + 晚风微拂 + 鎏金垂柳烟火
 */
(function () {
  class RuiCinemaEffects {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.act = 0;
      this.time = 0;

      // 平滑追踪指针（兼顾聚光灯与 3D 视差输出）
      this.pointer = { x: 0, y: 0, tx: 0, ty: 0, inside: false };

      // 通用缓飘细金尘（克制雅致）
      this.dust = Array.from({ length: 34 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.5,
        vy: -0.00025 - Math.random() * 0.00045,
        phase: Math.random() * Math.PI * 2,
      }));

      // 通用瞬态粒子：波纹、金箔/烟火粒子、珠宝星芒、敦煌飘带、祈愿孔明灯
      this.ripples = [];
      this.sparks = [];
      this.glints = [];
      this.wishLanterns = [];
      this.lastMoveFx = 0;

      // 敦煌 3 缕轻盈半透明丝绸流光链
      this.ribbons = [
        { color: 'rgba(223, 190, 116, 0.32)', edge: 'rgba(251, 240, 206, 0.68)', w: 18, phase: 0, pts: [] },
        { color: 'rgba(196, 43, 40, 0.28)', edge: 'rgba(255, 224, 168, 0.52)', w: 14, phase: 2.1, pts: [] },
        { color: 'rgba(31, 154, 138, 0.26)', edge: 'rgba(223, 190, 116, 0.48)', w: 11, phase: 4.2, pts: [] },
      ];
      this.resetRibbons(720, 420);
    }

    resetRibbons(cx, cy) {
      for (const rb of this.ribbons) {
        rb.pts = Array.from({ length: 34 }, (_, i) => ({ x: cx - i * 8, y: cy }));
      }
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
        this.pointer.x = this.pointer.tx = this.width * 0.56;
        this.pointer.y = this.pointer.ty = this.height * 0.45;
        this.resetRibbons(this.width * 0.56, this.height * 0.45);
      }
    }

    setAct(idx) {
      this.act = idx;
      this.ripples = [];
      this.sparks = [];
      this.glints = [];
      if (idx === 2 && this.width) {
        this.resetRibbons(this.width * 0.56, this.height * 0.45);
      }
    }

    onPointerMove(x, y) {
      this.pointer.tx = x;
      this.pointer.ty = y;
      this.pointer.inside = true;

      const now = performance.now();
      if (this.act === 1 && now - this.lastMoveFx > 130) {
        this.lastMoveFx = now;
        this.ripples.push({ x, y, r: 8, maxR: 96, alpha: 0.52, thin: true });
      } else if (this.act === 3 && now - this.lastMoveFx > 110) {
        this.lastMoveFx = now;
        // 聚光灯扫过凤冠区域时激发 Cartier 珠宝星芒
        this.glints.push({
          x: x + (Math.random() - 0.5) * 90,
          y: y + (Math.random() - 0.5) * 90,
          size: 8 + Math.random() * 14,
          life: 1,
        });
      }
    }

    onPointerLeave() {
      this.pointer.inside = false;
    }

    /** 幕 0：醒狮点睛流金爆发 */
    burstGold(x = this.width * 0.56, y = this.height * 0.44) {
      this.ripples.push({ x, y, r: 16, maxR: 260, alpha: 0.85, thin: false });
      this.ripples.push({ x, y, r: 6, maxR: 180, alpha: 0.65, thin: true });
      for (let i = 0; i < 42; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * 5.8;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 1.2,
          life: 1,
          size: 1.8 + Math.random() * 3.2,
          gravity: 0.055,
          color: i % 3 === 0 ? '#FBF0CE' : (i % 3 === 1 ? '#DFBE74' : '#E04838'),
        });
      }
    }

    /** 幕 1：锦鲤池落瓣生波 */
    dropLotusRipple(x = this.width * 0.56, y = this.height * 0.46) {
      this.ripples.push({ x, y, r: 10, maxR: 210, alpha: 0.82, thin: false });
      this.ripples.push({ x, y, r: 2, maxR: 145, alpha: 0.55, thin: true });
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 0.8 + Math.random() * 2.4;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 1,
          size: 1.6 + Math.random() * 2.2,
          gravity: 0.008,
          color: '#FBF0CE',
        });
      }
    }

    /** 幕 2：敦煌飞天旋舞起势 */
    flourishSilk() {
      const cx = this.width * 0.56;
      const cy = this.height * 0.44;
      for (let i = 0; i < 24; i++) {
        this.sparks.push({
          x: cx + (Math.random() - 0.5) * 320,
          y: cy + (Math.random() - 0.5) * 180,
          vx: (Math.random() - 0.5) * 1.6,
          vy: 0.4 + Math.random() * 1.1,
          life: 1,
          size: 2.5 + Math.random() * 3,
          gravity: 0.01,
          color: i % 2 === 0 ? '#FBF0CE' : '#DFBE74',
        });
      }
    }

    /** 幕 3：凤冠释光珠宝星芒雨 */
    burstCrownGlints() {
      const cx = this.width * 0.57;
      const cy = this.height * 0.45;
      this.ripples.push({ x: cx, y: cy, r: 24, maxR: 280, alpha: 0.7, thin: true });
      for (let i = 0; i < 14; i++) {
        this.glints.push({
          x: cx + (Math.random() - 0.5) * 300,
          y: cy + (Math.random() - 0.5) * 240,
          size: 12 + Math.random() * 18,
          life: 1 + Math.random() * 0.35,
        });
      }
    }

    /** 幕 4：放飞亲笔题字祈愿孔明灯 */
    launchWishLantern(text) {
      const clean = (text || '').trim() || '岁岁平安';
      this.wishLanterns.push({
        x: this.width * (0.46 + Math.random() * 0.24),
        y: this.height * 0.84,
        vy: 0.55 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        scale: 1.05,
        text: clean,
        alpha: 0,
      });
      if (this.wishLanterns.length > 8) this.wishLanterns.shift();
    }

    /** 幕 4：夜空细腻鎏金垂柳烟火（带丝滑拖尾光丝与双环绽放） */
    burstFirework(x = this.width * 0.56, y = this.height * 0.28) {
      this.ripples.push({ x, y, r: 8, maxR: 150, alpha: 0.6, thin: true });
      const rings = [
        { count: 44, minSpd: 2.6, maxSpd: 5.4, colorA: '#FBF0CE', colorB: '#DFBE74' },
        { count: 24, minSpd: 1.1, maxSpd: 2.6, colorA: '#FFFFFF', colorB: '#FF9E5E' },
      ];
      for (const ring of rings) {
        for (let i = 0; i < ring.count; i++) {
          const a = (i / ring.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
          const spd = ring.minSpd + Math.random() * (ring.maxSpd - ring.minSpd);
          this.sparks.push({
            x,
            y,
            px: x,
            py: y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            life: 1.15 + Math.random() * 0.35,
            size: 1.6 + Math.random() * 1.8,
            gravity: 0.042,
            trail: true,
            color: i % 2 === 0 ? ring.colorA : ring.colorB,
          });
        }
      }
    }

    drawStarGlint(ctx, g) {
      const s = g.size * Math.sin(Math.min(1, g.life) * Math.PI);
      if (s < 1) return;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.globalAlpha = Math.min(1, g.life) * 0.92;
      ctx.fillStyle = '#FBF0CE';
      ctx.shadowColor = '#DFBE74';
      ctx.shadowBlur = 14;

      // 纤细高级四芒星
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.08, -s * 0.08, s, 0);
      ctx.quadraticCurveTo(s * 0.08, s * 0.08, 0, s);
      ctx.quadraticCurveTo(-s * 0.08, s * 0.08, -s, 0);
      ctx.quadraticCurveTo(-s * 0.08, -s * 0.08, 0, -s);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawWishLantern(ctx, l) {
      const lw = 44 * l.scale;
      const lh = 72 * l.scale;
      const sway = Math.sin(this.time * 1.4 + l.phase) * 0.055;

      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(sway);
      ctx.globalAlpha = Math.min(1, l.alpha);

      // 柔和电影烛光外晕
      const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, lw * 2.5);
      halo.addColorStop(0, 'rgba(255, 198, 108, 0.44)');
      halo.addColorStop(1, 'rgba(255, 120, 48, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, lw * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // 孔明灯修长弧形宣纸灯体
      const grad = ctx.createLinearGradient(0, -lh * 0.5, 0, lh * 0.5);
      grad.addColorStop(0, 'rgba(182, 42, 32, 0.92)');
      grad.addColorStop(0.58, 'rgba(228, 108, 50, 0.92)');
      grad.addColorStop(1, 'rgba(255, 240, 188, 0.96)');
      ctx.beginPath();
      ctx.moveTo(-lw * 0.42, -lh * 0.5);
      ctx.quadraticCurveTo(0, -lh * 0.6, lw * 0.42, -lh * 0.5);
      ctx.quadraticCurveTo(lw * 0.54, -lh * 0.05, lw * 0.34, lh * 0.48);
      ctx.lineTo(-lw * 0.34, lh * 0.48);
      ctx.quadraticCurveTo(-lw * 0.54, -lh * 0.05, -lw * 0.42, -lh * 0.5);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 240, 206, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 底部暖光烛芯
      ctx.fillStyle = '#FFFBEA';
      ctx.beginPath();
      ctx.arc(0, lh * 0.43, lw * 0.13, 0, Math.PI * 2);
      ctx.fill();

      // 疏朗清晰的纤细竖排宋刻题字（杜绝重叠）
      const chars = Array.from(l.text).slice(0, 4);
      const count = Math.max(1, chars.length);
      const fontSize = Math.max(9.5, Math.round(10.5 * l.scale));
      const spanH = lh * 0.68;
      const stepY = spanH / count;
      const startY = -lh * 0.36 + stepY * 0.5;

      ctx.font = `400 ${fontSize}px "Noto Serif SC", "Songti SC", serif`;
      ctx.fillStyle = '#FFF9E6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, 0, startY + idx * stepY);
      });

      ctx.restore();
    }

    updateAndRender(dt) {
      if (!this.width || !this.height) return;
      const ctx = this.ctx;
      this.time += dt;

      // 平滑指针追踪
      if (!this.pointer.inside) {
        this.pointer.tx = this.width * 0.56 + Math.cos(this.time * 0.55) * 70;
        this.pointer.ty = this.height * 0.45 + Math.sin(this.time * 0.72) * 45;
      }
      this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.09;
      this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.09;

      ctx.clearRect(0, 0, this.width, this.height);

      // 1. 柔暖美术馆聚光灯微晕（随指针流转提亮画面肌理）
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const spotR = Math.min(this.width, this.height) * 0.44;
      const spot = ctx.createRadialGradient(
        this.pointer.x,
        this.pointer.y,
        0,
        this.pointer.x,
        this.pointer.y,
        spotR
      );
      spot.addColorStop(0, 'rgba(245, 214, 146, 0.13)');
      spot.addColorStop(0.55, 'rgba(223, 190, 116, 0.04)');
      spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();

      // 2. 极细腻缓飘赤金微尘
      for (const d of this.dust) {
        d.y += d.vy;
        if (d.y < -0.02) {
          d.y = 1.02;
          d.x = Math.random();
        }
        const a = 0.18 + 0.42 * (0.5 + 0.5 * Math.sin(this.time * 1.8 + d.phase));
        ctx.fillStyle = `rgba(251, 240, 206, ${a})`;
        ctx.beginPath();
        ctx.arc((d.x + Math.sin(this.time * 0.5 + d.phase) * 0.006) * this.width, d.y * this.height, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. 第 2 幕专属：敦煌流光柔体飘带叠加
      if (this.act === 2) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const rb of this.ribbons) {
          const ang = this.time * 1.8 + rb.phase;
          const hx = this.pointer.x + Math.cos(ang) * 28;
          const hy = this.pointer.y + Math.sin(ang * 1.2) * 20;
          rb.pts[0].x += (hx - rb.pts[0].x) * 0.24;
          rb.pts[0].y += (hy - rb.pts[0].y) * 0.24;

          for (let i = 1; i < rb.pts.length; i++) {
            const prev = rb.pts[i - 1];
            const cur = rb.pts[i];
            cur.x += (prev.x - cur.x) * 0.34;
            cur.y += (prev.y - cur.y) * 0.34 - 0.18;
          }

          ctx.strokeStyle = rb.edge;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(rb.pts[0].x, rb.pts[0].y);
          for (let i = 1; i < rb.pts.length; i++) ctx.lineTo(rb.pts[i].x, rb.pts[i].y);
          ctx.stroke();

          ctx.strokeStyle = rb.color;
          ctx.lineWidth = rb.w;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. 鎏金涟漪光环（醒狮点睛 / 锦鲤水波 / 凤冠释光）
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += rp.thin ? 2.4 : 3.2;
        rp.alpha = Math.max(0, 1 - rp.r / rp.maxR) * (rp.thin ? 0.55 : 0.8);
        ctx.save();
        ctx.strokeStyle = `rgba(251, 240, 206, ${rp.alpha})`;
        ctx.lineWidth = rp.thin ? 1 : 1.8;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (rp.r >= rp.maxR) this.ripples.splice(i, 1);
      }

      // 5. 流金火花与垂柳拖尾烟火粒子
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.px = sp.x;
        sp.py = sp.y;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += sp.gravity;
        sp.vx *= 0.972;
        sp.life -= dt * (sp.trail ? 0.62 : 0.78);
        if (sp.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, sp.life));
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = sp.trail ? 12 : 8;
        if (sp.trail) {
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = sp.size * 0.95;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sp.px - sp.vx * 2.2, sp.py - sp.vy * 2.2);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();
        }
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 6. 第 3 幕专属：珠宝四芒星辉
      for (let i = this.glints.length - 1; i >= 0; i--) {
        const g = this.glints[i];
        g.life -= dt * 1.15;
        if (g.life <= 0) {
          this.glints.splice(i, 1);
          continue;
        }
        this.drawStarGlint(ctx, g);
      }

      // 7. 第 4 幕专属：亲笔题字孔明灯缓缓升入电影灯海
      if (this.act === 4) {
        const wind = ((this.pointer.x / this.width) - 0.5) * 0.7;
        for (let i = this.wishLanterns.length - 1; i >= 0; i--) {
          const l = this.wishLanterns[i];
          l.y -= l.vy;
          l.x += wind + Math.sin(this.time + l.phase) * 0.25;
          l.alpha = Math.min(1, l.alpha + dt * 1.4);
          l.scale = Math.max(0.55, 0.55 + (l.y / this.height) * 0.65);
          this.drawWishLantern(ctx, l);
          if (l.y < -80) this.wishLanterns.splice(i, 1);
        }
      }
    }
  }

  window.RuiCinemaEffects = RuiCinemaEffects;
})();
