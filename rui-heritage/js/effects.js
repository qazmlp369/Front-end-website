/**
 * 瑞象 · RÙI V4 国漫电影大银幕光影与粒子交互引擎
 * - 幕 0（雄狮逐日）：逆光金尘 + 击鼓点睛爆出绯红花瓣与金霞波纹
 * - 幕 1（蜀韵变脸）：古戏台浮尘星火 + 拂袖变脸瞬间迸发赤金/沧澜/霜白对应色流光星火
 * - 幕 2（红棠游鲤）：落水海棠花瓣 + 镜面水波金涟漪
 * - 幕 3（飞天流霞）：指针牵引 3 缕轻盈国漫敦煌彩绸流光 + 金莲瓣雨
 * - 幕 4（长安上元）：国漫风竖排题字孔明灯缓缓升入灯海 + 垂柳鎏金烟火
 */
(function () {
  class RuiAnimeEffects {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.act = 0;
      this.time = 0;
      this.pointer = { x: 0, y: 0, tx: 0, ty: 0, inside: false };

      this.ambient = Array.from({ length: 30 }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: 2.5 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 1.2,
        speed: 0.018 + Math.random() * 0.028,
        phase: Math.random() * Math.PI * 2,
      }));

      this.particles = [];
      this.ripples = [];
      this.lanterns = [];
      this.lastMoveAt = 0;

      // 幕 3 飞天流霞半透明国漫长绫
      this.ribbons = [
        { color: 'rgba(218, 68, 52, 0.34)', edge: 'rgba(255, 240, 198, 0.78)', w: 16, phase: 0, pts: [] },
        { color: 'rgba(42, 168, 152, 0.3)', edge: 'rgba(255, 236, 184, 0.7)', w: 13, phase: 2.1, pts: [] },
        { color: 'rgba(236, 199, 118, 0.34)', edge: 'rgba(255, 248, 224, 0.85)', w: 10, phase: 4.2, pts: [] },
      ];
      this.resetRibbons(760, 420);
    }

    resetRibbons(cx, cy) {
      for (const rb of this.ribbons) {
        rb.pts = Array.from({ length: 32 }, (_, i) => ({ x: cx - i * 8, y: cy }));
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
        this.pointer.x = this.pointer.tx = this.width * 0.6;
        this.pointer.y = this.pointer.ty = this.height * 0.45;
        this.resetRibbons(this.width * 0.6, this.height * 0.45);
      }
    }

    setAct(idx) {
      this.act = idx;
      this.particles = [];
      this.ripples = [];
      if (idx === 3 && this.width) {
        this.resetRibbons(this.width * 0.6, this.height * 0.45);
      }
    }

    onPointerMove(x, y) {
      this.pointer.tx = x;
      this.pointer.ty = y;
      this.pointer.inside = true;

      const now = performance.now();
      if (this.act === 2 && now - this.lastMoveAt > 130) {
        this.lastMoveAt = now;
        this.ripples.push({ x, y, r: 8, maxR: 96, alpha: 0.56, thin: true });
      }
    }

    onPointerLeave() {
      this.pointer.inside = false;
    }

    /** 幕 0：雄狮逐日击鼓点睛爆发 */
    burstLionPetals(x = this.width * 0.62, y = this.height * 0.36) {
      this.ripples.push({ x, y, r: 16, maxR: 250, alpha: 0.85, thin: false });
      const colors = ['#FFF3CC', '#ECC776', '#FF9AA2', '#E04438'];
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.8 + Math.random() * 5.8;
        this.particles.push({
          kind: i % 2 === 0 ? 'petal' : 'spark',
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 1.6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.14,
          size: i % 2 === 0 ? (5 + Math.random() * 5) : (2 + Math.random() * 2.5),
          gravity: 0.045,
          life: 1.2 + Math.random() * 0.4,
          color: colors[i % colors.length],
        });
      }
    }

    /** 幕 1：川剧变脸瞬息爆发（按新脸谱主色定制星火色彩！） */
    burstOperaSparks(faceIdx = 0, x = this.width * 0.63, y = this.height * 0.38) {
      const palettes = [
        ['#FFF2C2', '#ECC776', '#E03B2C', '#FF8566'], // 0 赤红忠义
        ['#E0FCFF', '#62E6DA', '#3A9BFF', '#FFF2C2'], // 1 沧澜青蓝
        ['#FFFFFF', '#FFF3CC', '#ECC776', '#FF9EA8'], // 2 霜白赤金
      ];
      const pal = palettes[faceIdx % palettes.length];
      this.ripples.push({ x, y, r: 14, maxR: 240, alpha: 0.82, thin: false });
      for (let i = 0; i < 46; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 2.0 + Math.random() * 6.4;
        this.particles.push({
          kind: 'trail',
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 1.8 + Math.random() * 2.2,
          gravity: 0.036,
          life: 1.05 + Math.random() * 0.35,
          color: pal[i % pal.length],
        });
      }
    }

    /** 幕 2：红棠游鲤落花惊波 */
    dropBegoniaRipple(x = this.width * 0.62, y = this.height * 0.56) {
      this.ripples.push({ x, y, r: 10, maxR: 200, alpha: 0.82, thin: false });
      this.ripples.push({ x, y, r: 2, maxR: 135, alpha: 0.56, thin: true });
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 0.8 + Math.random() * 2.6;
        this.particles.push({
          kind: 'petal',
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 0.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.1,
          size: 4.5 + Math.random() * 4.5,
          gravity: 0.015,
          life: 1.4,
          color: i % 3 === 0 ? '#FFF3CC' : '#F25C54',
        });
      }
    }

    /** 幕 3：敦煌飞天撒金莲瓣雨 */
    showerFeitianPetals() {
      const colors = ['#FFF2C2', '#ECC776', '#F48C72', '#6FD6C2'];
      for (let i = 0; i < 34; i++) {
        this.particles.push({
          kind: i % 3 === 0 ? 'spark' : 'petal',
          x: this.width * (0.28 + Math.random() * 0.64),
          y: this.height * (0.06 + Math.random() * 0.34),
          vx: (Math.random() - 0.5) * 1.4,
          vy: 0.6 + Math.random() * 1.3,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.1,
          size: 4.5 + Math.random() * 5,
          gravity: 0.012,
          life: 1.5,
          color: colors[i % colors.length],
        });
      }
    }

    /** 幕 4：放飞题字孔明灯 */
    launchWishLantern(text) {
      const clean = (text || '').trim() || '岁岁长安';
      this.lanterns.push({
        x: this.width * (0.46 + Math.random() * 0.24),
        y: this.height * 0.84,
        vy: 0.54 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
        scale: 1.05,
        text: clean,
        alpha: 0,
      });
      if (this.lanterns.length > 8) this.lanterns.shift();
    }

    /** 幕 4：长安夜空饱满双环鎏金菊花烟火 */
    burstFirework(x = this.width * 0.52, y = this.height * 0.26) {
      this.ripples.push({ x, y, r: 10, maxR: 185, alpha: 0.78, thin: false });
      this.ripples.push({ x, y, r: 4, maxR: 120, alpha: 0.6, thin: true });
      const rings = [
        { count: 52, spdMin: 3.4, spdMax: 6.2, colors: ['#FFF6D6', '#ECC776', '#FFB068'] },
        { count: 32, spdMin: 1.5, spdMax: 3.1, colors: ['#FFFFFF', '#FF8E9E', '#FFF3CC'] },
      ];
      for (const ring of rings) {
        for (let i = 0; i < ring.count; i++) {
          const a = (i / ring.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
          const spd = ring.spdMin + Math.random() * (ring.spdMax - ring.spdMin);
          this.particles.push({
            kind: 'trail',
            x,
            y,
            px: x,
            py: y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: 2.0 + Math.random() * 1.8,
            gravity: 0.026,
            life: 1.25 + Math.random() * 0.35,
            color: ring.colors[i % ring.colors.length],
          });
        }
      }
    }

    drawPetal(ctx, x, y, size, rot, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.bezierCurveTo(size * 0.8, -size * 0.45, size * 0.72, size * 0.65, 0, size);
      ctx.bezierCurveTo(-size * 0.72, size * 0.65, -size * 0.8, -size * 0.45, 0, -size);
      ctx.fill();
      ctx.restore();
    }

    drawLantern(ctx, l) {
      const lw = 46 * l.scale;
      const lh = 72 * l.scale;
      const sway = Math.sin(this.time * 1.45 + l.phase) * 0.055;

      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(sway);
      ctx.globalAlpha = Math.min(1, l.alpha);

      const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, lw * 2.4);
      halo.addColorStop(0, 'rgba(255, 200, 112, 0.46)');
      halo.addColorStop(1, 'rgba(255, 120, 48, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, lw * 2.4, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createLinearGradient(0, -lh * 0.5, 0, lh * 0.5);
      grad.addColorStop(0, 'rgba(186, 44, 34, 0.94)');
      grad.addColorStop(0.58, 'rgba(232, 112, 52, 0.94)');
      grad.addColorStop(1, 'rgba(255, 240, 192, 0.96)');
      ctx.beginPath();
      ctx.moveTo(-lw * 0.42, -lh * 0.5);
      ctx.quadraticCurveTo(0, -lh * 0.6, lw * 0.42, -lh * 0.5);
      ctx.quadraticCurveTo(lw * 0.54, -lh * 0.05, lw * 0.34, lh * 0.48);
      ctx.lineTo(-lw * 0.34, lh * 0.48);
      ctx.quadraticCurveTo(-lw * 0.54, -lh * 0.05, -lw * 0.42, -lh * 0.5);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 243, 204, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#FFFDF0';
      ctx.beginPath();
      ctx.arc(0, lh * 0.43, lw * 0.13, 0, Math.PI * 2);
      ctx.fill();

      // 疏朗清晰竖排四字心愿
      const chars = Array.from(l.text).slice(0, 4);
      const count = Math.max(1, chars.length);
      const fontSize = Math.max(9.5, Math.round(11 * l.scale));
      const spanH = lh * 0.68;
      const stepY = spanH / count;
      const startY = -lh * 0.36 + stepY * 0.5;

      ctx.font = `600 ${fontSize}px "Noto Serif SC", "Songti SC", serif`;
      ctx.fillStyle = '#FFF9E8';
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

      if (!this.pointer.inside) {
        this.pointer.tx = this.width * 0.6 + Math.cos(this.time * 0.55) * 65;
        this.pointer.ty = this.height * 0.45 + Math.sin(this.time * 0.72) * 40;
      }
      this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.1;
      this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.1;

      ctx.clearRect(0, 0, this.width, this.height);

      // 1. 各幕专属电影氛围缓飘微粒
      for (const a of this.ambient) {
        if (this.act === 0 || this.act === 2 || this.act === 3) {
          a.y += a.speed * dt;
          a.x += Math.sin(this.time + a.phase) * 0.01 * dt;
          a.rot += a.vrot * dt;
          if (a.y > 1.05) { a.y = -0.05; a.x = Math.random(); }
          const pColor = this.act === 2 ? '#F46E66' : (this.act === 0 ? '#FFB5BC' : '#FFE8A8');
          this.drawPetal(ctx, a.x * this.width, a.y * this.height, a.size, a.rot, pColor, 0.58);
        } else {
          // 幕 1 戏台金火星尘 / 幕 4 上元夜星
          a.y -= a.speed * 0.55 * dt;
          if (a.y < -0.04) { a.y = 1.04; a.x = Math.random(); }
          const alpha = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(this.time * 2.2 + a.phase));
          ctx.fillStyle = `rgba(255, 232, 168, ${alpha})`;
          ctx.beginPath();
          ctx.arc((a.x + Math.sin(this.time + a.phase) * 0.008) * this.width, a.y * this.height, a.size * 0.36, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. 幕 3 飞天流霞半透明国漫长绫
      if (this.act === 3) {
        ctx.save();
        for (const rb of this.ribbons) {
          const ang = this.time * 1.85 + rb.phase;
          const hx = this.pointer.x + Math.cos(ang) * 26;
          const hy = this.pointer.y + Math.sin(ang * 1.25) * 18;
          rb.pts[0].x += (hx - rb.pts[0].x) * 0.24;
          rb.pts[0].y += (hy - rb.pts[0].y) * 0.24;
          for (let i = 1; i < rb.pts.length; i++) {
            rb.pts[i].x += (rb.pts[i - 1].x - rb.pts[i].x) * 0.34;
            rb.pts[i].y += (rb.pts[i - 1].y - rb.pts[i].y) * 0.34 - 0.16;
          }
          ctx.strokeStyle = rb.color;
          ctx.lineWidth = rb.w;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(rb.pts[0].x, rb.pts[0].y);
          for (let i = 1; i < rb.pts.length; i++) ctx.lineTo(rb.pts[i].x, rb.pts[i].y);
          ctx.stroke();

          ctx.strokeStyle = rb.edge;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. 鎏金涟漪波环
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += rp.thin ? 2.4 : 3.2;
        rp.alpha = Math.max(0, 1 - rp.r / rp.maxR) * (rp.thin ? 0.56 : 0.82);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 243, 204, ${rp.alpha})`;
        ctx.lineWidth = rp.thin ? 1.1 : 1.9;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (rp.r >= rp.maxR) this.ripples.splice(i, 1);
      }

      // 4. 爆发粒子与垂柳拖尾光丝
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.974;
        if (p.rot !== undefined) p.rot += p.vrot;
        p.life -= dt * (p.kind === 'trail' ? 0.65 : 0.62);
        if (p.life <= 0) { this.particles.splice(i, 1); continue; }

        if (p.kind === 'petal') {
          this.drawPetal(ctx, p.x, p.y, p.size, p.rot, p.color, p.life);
        } else if (p.kind === 'trail') {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 11;
          ctx.beginPath();
          ctx.moveTo(p.px - p.vx * 2.3, p.py - p.vy * 2.3);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 5. 幕 4 长安上元祈愿天灯升空
      if (this.act === 4) {
        const wind = ((this.pointer.x / this.width) - 0.5) * 0.65;
        for (let i = this.lanterns.length - 1; i >= 0; i--) {
          const l = this.lanterns[i];
          l.y -= l.vy;
          l.x += wind + Math.sin(this.time + l.phase) * 0.25;
          l.alpha = Math.min(1, l.alpha + dt * 1.5);
          l.scale = Math.max(0.56, 0.56 + (l.y / this.height) * 0.64);
          this.drawLantern(ctx, l);
          if (l.y < -85) this.lanterns.splice(i, 1);
        }
      }
    }
  }

  window.RuiAnimeEffects = RuiAnimeEffects;
})();
