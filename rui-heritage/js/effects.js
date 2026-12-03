/**
 * 瑞象 · RÙI V4.5 电影级高阶物理交互引擎
 * 五幕彻底不同的空间物理与仪式感操控：
 * - 幕 0（雄狮逐日）：长按蓄力旋转赤金八卦阵 + 松手爆发万丈破晓神光束 + 冲天绯红花雨
 * - 幕 1（蜀韵变脸）：拖拽水袖揭面实时燃烧流金火星 + 变脸瞬间三色定制流光炸裂
 * - 幕 2（红棠游鲤）：2 尾真实多节骨骼半透明灵光锦鲤循指尖游弋，按住旋成发光太极双鱼水波阵！
 * - 幕 3（飞天流霞）：按住画布凌空手绘「敦煌织绫」，亲手在云海中绘出乘风波动的立体金边彩绸！
 * - 幕 4（长安上元）：真实从古桥升空的流火礼花弹 + 到达点击处炸裂双环大菊花烟花 + 实时湖面绚丽倒影！
 */
(function () {
  class RuiCinemaFX {
    constructor(canvas, onFlash) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.onFlash = onFlash || (() => {});
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.act = 0;
      this.time = 0;
      this.pointer = { x: 0, y: 0, tx: 0, ty: 0, inside: false, down: false };

      // 幕 0：长按聚气鼓阵 + 破晓万丈神光束
      this.charge = { active: false, x: 0, y: 0, level: 0 };
      this.godRays = { alpha: 0, x: 0, y: 0, rot: 0 };

      // 幕 2：两尾真实 11 节骨骼半透明发光灵鲤（朱红灵鲤 + 玉金灵鲤）
      this.spiritKois = [
        this.makeSpiritKoi(0, '#FF6B5B', '#FFF0C2'),
        this.makeSpiritKoi(Math.PI, '#FFE599', '#FFFFFF'),
      ];
      this.koiOrbitMode = false;

      // 幕 3：用户亲手凌空织就的敦煌长绫列表（最多保留 6 条乘风飘荡并缓缓羽化）
      this.wovenRibbons = [];
      this.activeRibbon = null;
      this.ribbonPaletteIdx = 0;

      // 幕 4：真实升空礼花弹（rockets） + 祈愿天灯（lanterns） + 湖面烟火倒影闪斑
      this.rockets = [];
      this.lanterns = [];
      this.waterGlows = [];

      // 通用细腻微粒、波纹与流光粒子
      this.ambient = Array.from({ length: 28 }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: 2.5 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 1.2,
        speed: 0.016 + Math.random() * 0.026,
        phase: Math.random() * Math.PI * 2,
      }));
      this.particles = [];
      this.ripples = [];
      this.lastMoveAt = 0;
    }

    makeSpiritKoi(orbitOffset, bodyColor, glowColor) {
      const segs = Array.from({ length: 11 }, (_, i) => ({ x: 760 - i * 8, y: 460 }));
      return {
        x: 760,
        y: 460,
        angle: orbitOffset,
        orbitOffset,
        phase: orbitOffset,
        bodyColor,
        glowColor,
        segs,
      };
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
      }
    }

    setAct(idx) {
      this.act = idx;
      this.particles = [];
      this.ripples = [];
      this.rockets = [];
      this.waterGlows = [];
      this.wovenRibbons = [];
      this.activeRibbon = null;
      this.charge.active = false;
      this.charge.level = 0;
      this.godRays.alpha = 0;
      this.koiOrbitMode = false;

      if (idx === 2 && this.width) {
        // 让两条灵鲤从画面右中湖心优雅游出
        this.spiritKois.forEach((k, i) => {
          k.x = this.width * (0.56 + i * 0.08);
          k.y = this.height * (0.48 + i * 0.06);
          k.segs.forEach((s, n) => { s.x = k.x - n * 8; s.y = k.y; });
        });
      }
    }

    // ---- 幕 0：长按聚气蓄鼓 & 松手爆发破晓神光 ----
    startCharge(x, y) {
      this.charge.active = true;
      this.charge.x = x;
      this.charge.y = y;
      this.charge.level = 0.12;
    }

    releaseCharge() {
      if (!this.charge.active) return 0;
      const power = Math.max(0.35, this.charge.level);
      const { x, y } = this.charge;
      this.charge.active = false;
      this.charge.level = 0;

      // 释放破晓万丈神光与多环冲波
      this.godRays = { alpha: 0.45 + power * 0.5, x, y, rot: Math.random() * Math.PI };
      this.ripples.push({ x, y, r: 18, maxR: 260 + power * 200, alpha: 0.9, thin: false });
      this.ripples.push({ x, y, r: 6, maxR: 160 + power * 140, alpha: 0.72, thin: true });

      const count = Math.round(32 + power * 42);
      const colors = ['#FFF6D6', '#ECC776', '#FF99A4', '#E04438'];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (2.2 + Math.random() * 6.5) * (0.7 + power * 0.65);
        this.particles.push({
          kind: i % 2 === 0 ? 'petal' : 'trail',
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 1.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.16,
          size: i % 2 === 0 ? (5 + Math.random() * 5.5) : (2 + Math.random() * 2),
          gravity: 0.04,
          life: 1.15 + Math.random() * 0.45,
          color: colors[i % colors.length],
        });
      }
      this.onFlash(0.42 * power);
      return power;
    }

    // ---- 幕 1：拖拽揭面刀锋火星 + 变脸三色爆发 ----
    emitBladeSpark(x, y) {
      for (let i = 0; i < 3; i++) {
        this.particles.push({
          kind: 'trail',
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 140,
          px: x,
          py: y,
          vx: (Math.random() - 0.5) * 3.2,
          vy: -1 - Math.random() * 2.2,
          size: 1.5 + Math.random() * 1.8,
          gravity: 0.03,
          life: 0.55 + Math.random() * 0.25,
          color: i === 0 ? '#FFF6D6' : '#E24438',
        });
      }
    }

    burstOperaSparks(faceIdx = 0, x = this.width * 0.64, y = this.height * 0.36) {
      const palettes = [
        ['#FFF3CC', '#ECC776', '#E03B2C', '#FF8566'],
        ['#E0FCFF', '#56E8DA', '#3A9BFF', '#FFF3CC'],
        ['#FFFFFF', '#FFF3CC', '#ECC776', '#FFA0AA'],
      ];
      const pal = palettes[faceIdx % palettes.length];
      this.ripples.push({ x, y, r: 16, maxR: 260, alpha: 0.85, thin: false });
      for (let i = 0; i < 54; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 2.4 + Math.random() * 6.8;
        this.particles.push({
          kind: 'trail',
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 1.8 + Math.random() * 2.2,
          gravity: 0.032,
          life: 1.05 + Math.random() * 0.35,
          color: pal[i % pal.length],
        });
      }
      this.onFlash(0.32);
    }

    // ---- 幕 2：红棠游鲤唤阵 & 落花惊波 ----
    triggerKoiVortex(x = this.width * 0.58, y = this.height * 0.52) {
      this.pointer.tx = x;
      this.pointer.ty = y;
      this.ripples.push({ x, y, r: 12, maxR: 230, alpha: 0.86, thin: false });
      this.ripples.push({ x, y, r: 4, maxR: 150, alpha: 0.6, thin: true });
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const spd = 1.1 + Math.random() * 2.4;
        this.particles.push({
          kind: 'petal',
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 0.3,
          rot: a,
          vrot: 0.08,
          size: 4.5 + Math.random() * 4,
          gravity: 0.01,
          life: 1.45,
          color: i % 3 === 0 ? '#FFF3CC' : '#F25C54',
        });
      }
    }

    // ---- 幕 3：亲手凌空织绫（按住绘出流光立体彩绸） ----
    startWeaveRibbon(x, y) {
      const styles = [
        { fill: 'rgba(218, 68, 52, 0.52)', edge: '#FFF2C2' },
        { fill: 'rgba(38, 174, 156, 0.48)', edge: '#FFF0BA' },
        { fill: 'rgba(236, 199, 118, 0.52)', edge: '#FFFFFF' },
      ];
      const st = styles[this.ribbonPaletteIdx % styles.length];
      this.ribbonPaletteIdx++;
      const rb = {
        pts: [{ x, y, vx: 0, vy: -0.15 }],
        fill: st.fill,
        edge: st.edge,
        life: 1,
        drawing: true,
        phase: Math.random() * Math.PI * 2,
      };
      this.activeRibbon = rb;
      this.wovenRibbons.push(rb);
      if (this.wovenRibbons.length > 7) this.wovenRibbons.shift();
    }

    extendWeaveRibbon(x, y) {
      if (!this.activeRibbon) return;
      const pts = this.activeRibbon.pts;
      const last = pts[pts.length - 1];
      if (Math.hypot(x - last.x, y - last.y) > 9) {
        pts.push({ x, y, vx: (x - last.x) * 0.02, vy: -0.22 });
        if (pts.length > 68) pts.shift();
        if (Math.random() > 0.55) {
          this.particles.push({
            kind: 'petal',
            x,
            y,
            vx: (Math.random() - 0.5) * 1.4,
            vy: 0.4 + Math.random() * 0.9,
            rot: Math.random() * Math.PI * 2,
            vrot: 0.08,
            size: 4 + Math.random() * 4,
            gravity: 0.01,
            life: 1.2,
            color: '#FFEAA6',
          });
        }
      }
    }

    endWeaveRibbon() {
      if (this.activeRibbon) {
        this.activeRibbon.drawing = false;
        this.activeRibbon = null;
      }
    }

    /** 一键编织一道飞天 S 形凌空彩绫 */
    autoWeaveRibbon() {
      const cx = this.width * 0.54;
      const cy = this.height * 0.44;
      this.startWeaveRibbon(cx - 210, cy + 70);
      for (let i = 1; i <= 38; i++) {
        const t = i / 38;
        const x = cx - 210 + t * 460;
        const y = cy + Math.sin(t * Math.PI * 2.2) * 105 - t * 40;
        this.extendWeaveRibbon(x, y);
      }
      this.endWeaveRibbon();
    }

    // ---- 幕 4：真实火箭升空炸裂大烟花 + 实时湖面倒影 + 题愿天灯 ----
    launchFireworkRocket(tx = this.width * 0.52, ty = this.height * 0.24) {
      const startX = tx + (Math.random() - 0.5) * 70;
      const startY = this.height * 0.72;
      const targetY = Math.min(this.height * 0.52, Math.max(this.height * 0.14, ty));
      this.rockets.push({
        x: startX,
        y: startY,
        tx,
        ty: targetY,
        vx: (tx - startX) * 0.045,
        vy: (targetY - startY) * 0.055,
        trail: [],
      });
    }

    explodeFirework(x, y) {
      this.ripples.push({ x, y, r: 10, maxR: 210, alpha: 0.85, thin: false });
      this.ripples.push({ x, y, r: 4, maxR: 140, alpha: 0.6, thin: true });

      const schemes = [
        ['#FFF7D6', '#ECC776', '#FF9F68', '#FFFFFF'],
        ['#FFE3EA', '#FF8CA2', '#FFF4C8', '#FFD175'],
        ['#D8FFF8', '#6BEAD6', '#FFF6D6', '#ECC776'],
      ];
      const pal = schemes[Math.floor(Math.random() * schemes.length)];

      // 外环盛世菊花 + 内环璀璨流金蕊
      const layers = [
        { count: 56, spdMin: 3.6, spdMax: 6.4 },
        { count: 32, spdMin: 1.5, spdMax: 3.2 },
      ];
      for (const layer of layers) {
        for (let i = 0; i < layer.count; i++) {
          const a = (i / layer.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
          const spd = layer.spdMin + Math.random() * (layer.spdMax - layer.spdMin);
          this.particles.push({
            kind: 'trail',
            x,
            y,
            px: x,
            py: y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: 2.0 + Math.random() * 1.9,
            gravity: 0.028,
            life: 1.3 + Math.random() * 0.4,
            color: pal[i % pal.length],
          });
        }
      }

      // 在底部湖面同步生成绚丽烟火倒影光斑
      this.waterGlows.push({ x, color: pal[1], alpha: 0.65, width: 140 });
      this.onFlash(0.36);
      if (window.RuiSound) window.RuiSound.playFireworkBoom();
    }

    launchWishLantern(text) {
      const fallbackWish = window.RuiI18n ? window.RuiI18n.getDefaultWish() : 'PEACE';
      const clean = (text || '').trim() || fallbackWish;
      this.lanterns.push({
        x: this.width * (0.44 + Math.random() * 0.24),
        y: this.height * 0.82,
        vy: 0.52 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
        scale: 1.05,
        text: clean,
        alpha: 0,
      });
      if (this.lanterns.length > 8) this.lanterns.shift();
    }

    onPointerMove(x, y) {
      this.pointer.tx = x;
      this.pointer.ty = y;
      this.pointer.inside = true;

      if (this.charge.active) {
        this.charge.x = x;
        this.charge.y = y;
      }

      const now = performance.now();
      if (this.act === 2 && now - this.lastMoveAt > 120) {
        this.lastMoveAt = now;
        this.ripples.push({ x, y, r: 8, maxR: 105, alpha: 0.58, thin: true });
      }
      if (this.act === 3 && this.activeRibbon) {
        this.extendWeaveRibbon(x, y);
      }
    }

    onPointerLeave() {
      this.pointer.inside = false;
      this.koiOrbitMode = false;
      this.endWeaveRibbon();
    }

    // ---- 绘制辅助函数 ----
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

    drawSpiritKoi(ctx, koi) {
      const segs = koi.segs;
      const n = segs.length;
      const widths = [0.6, 0.95, 1.0, 0.92, 0.8, 0.65, 0.5, 0.36, 0.24, 0.14, 0.06];
      const baseSize = 11.5;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // 飘逸透明金纱尾鳍
      const tail = segs[n - 1];
      const pre = segs[n - 2];
      const ta = Math.atan2(tail.y - pre.y, tail.x - pre.x);
      ctx.save();
      ctx.translate(tail.x, tail.y);
      ctx.rotate(ta);
      ctx.fillStyle = koi.glowColor;
      ctx.globalAlpha = 0.48;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(16, -18, 30, -12);
      ctx.quadraticCurveTo(14, 0, 30, 12);
      ctx.quadraticCurveTo(16, 18, 0, 0);
      ctx.fill();
      ctx.restore();

      // 发光流线型鱼身
      const left = [];
      const right = [];
      for (let i = 0; i < n; i++) {
        const cur = segs[i];
        const prev = segs[Math.max(0, i - 1)];
        const next = segs[Math.min(n - 1, i + 1)];
        const ang = Math.atan2(prev.y - next.y, prev.x - next.x);
        const w = baseSize * widths[i];
        left.push({ x: cur.x + Math.cos(ang + Math.PI / 2) * w, y: cur.y + Math.sin(ang + Math.PI / 2) * w });
        right.push({ x: cur.x + Math.cos(ang - Math.PI / 2) * w, y: cur.y + Math.sin(ang - Math.PI / 2) * w });
      }
      ctx.beginPath();
      ctx.moveTo(left[0].x, left[0].y);
      for (let i = 1; i < n; i++) ctx.lineTo(left[i].x, left[i].y);
      for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
      ctx.closePath();
      ctx.globalAlpha = 0.62;
      ctx.fillStyle = koi.bodyColor;
      ctx.shadowColor = koi.glowColor;
      ctx.shadowBlur = 16;
      ctx.fill();

      ctx.strokeStyle = koi.glowColor;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.8;
      ctx.stroke();
      ctx.restore();
    }

    drawWovenRibbon(ctx, rb) {
      const pts = rb.pts;
      if (pts.length < 3) return;
      const n = pts.length;
      const left = [];
      const right = [];

      for (let i = 0; i < n; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(n - 1, i + 1)];
        const ang = Math.atan2(next.y - prev.y, next.x - prev.x);
        const t = i / (n - 1);
        const twist = 0.4 + 0.6 * Math.abs(Math.sin(this.time * 2.6 - i * 0.18 + rb.phase));
        const hw = 18 * Math.sin(t * Math.PI) * twist + 1.5;
        left.push({ x: pts[i].x + Math.cos(ang + Math.PI / 2) * hw, y: pts[i].y + Math.sin(ang + Math.PI / 2) * hw });
        right.push({ x: pts[i].x + Math.cos(ang - Math.PI / 2) * hw, y: pts[i].y + Math.sin(ang - Math.PI / 2) * hw });
      }

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = Math.max(0, rb.life);
      ctx.beginPath();
      ctx.moveTo(left[0].x, left[0].y);
      for (let i = 1; i < n; i++) ctx.lineTo(left[i].x, left[i].y);
      for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
      ctx.closePath();
      ctx.fillStyle = rb.fill;
      ctx.fill();

      ctx.strokeStyle = rb.edge;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(left[0].x, left[0].y);
      for (let i = 1; i < n; i++) ctx.lineTo(left[i].x, left[i].y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(right[0].x, right[0].y);
      for (let i = 1; i < n; i++) ctx.lineTo(right[i].x, right[i].y);
      ctx.stroke();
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

      const hasCJK = /[\u3000-\u9fff\uf900-\ufaff]/.test(l.text);
      ctx.fillStyle = '#FFF9E8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (hasCJK) {
        const chars = Array.from(l.text).slice(0, 4);
        const count = Math.max(1, chars.length);
        const fontSize = Math.max(9.5, Math.round(11 * l.scale));
        const spanH = lh * 0.68;
        const stepY = spanH / count;
        const startY = -lh * 0.36 + stepY * 0.5;

        ctx.font = `600 ${fontSize}px "Noto Serif SC", "Songti SC", serif`;
        chars.forEach((ch, idx) => ctx.fillText(ch, 0, startY + idx * stepY));
      } else {
        const raw = l.text.trim().toUpperCase().slice(0, 12);
        const words = raw.split(/\s+/).filter(Boolean);
        let lines = [];
        if (words.length >= 2) {
          lines = [words[0].slice(0, 6), words.slice(1).join(' ').slice(0, 6)];
        } else if (raw.length > 6) {
          const mid = Math.ceil(raw.length / 2);
          lines = [raw.slice(0, mid), raw.slice(mid)];
        } else {
          lines = [raw || 'PEACE'];
        }
        const fontSize = Math.max(7.5, Math.round((lines.length > 1 ? 8.2 : 9.2) * l.scale));
        const maxW = lw * 0.76;
        ctx.font = `600 ${fontSize}px "Cinzel", Georgia, serif`;
        if (lines.length === 1) {
          ctx.fillText(lines[0], 0, -lh * 0.04, maxW);
        } else {
          const lineGap = fontSize * 1.35;
          ctx.fillText(lines[0], 0, -lh * 0.04 - lineGap * 0.5, maxW);
          ctx.fillText(lines[1], 0, -lh * 0.04 + lineGap * 0.5, maxW);
        }
      }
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
      this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.12;
      this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.12;

      ctx.clearRect(0, 0, this.width, this.height);

      // 1. 幕 0 蓄力旋转聚气八卦阵 + 松手爆发万丈破晓神光束
      if (this.act === 0) {
        if (this.charge.active) {
          this.charge.level = Math.min(1, this.charge.level + dt * 0.82);
          const lv = this.charge.level;
          const rad = 34 + lv * 78;
          ctx.save();
          ctx.translate(this.charge.x, this.charge.y);
          ctx.rotate(this.time * (1.5 + lv * 3.5));
          ctx.strokeStyle = `rgba(255, 243, 204, ${0.45 + lv * 0.5})`;
          ctx.lineWidth = 1.6 + lv * 1.4;
          ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // 内八卦八芒刻度
          ctx.strokeStyle = `rgba(226, 68, 56, ${0.5 + lv * 0.5})`;
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * (rad * 0.55), Math.sin(a) * (rad * 0.55));
            ctx.lineTo(Math.cos(a) * (rad * 0.92), Math.sin(a) * (rad * 0.92));
            ctx.stroke();
          }
          ctx.restore();
        }

        if (this.godRays.alpha > 0.01) {
          this.godRays.alpha *= 0.945;
          this.godRays.rot += dt * 0.25;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.translate(this.godRays.x, this.godRays.y);
          ctx.rotate(this.godRays.rot);
          for (let i = 0; i < 12; i++) {
            ctx.rotate(Math.PI / 6);
            const g = ctx.createLinearGradient(0, 0, 560, 0);
            g.addColorStop(0, `rgba(255, 242, 198, ${this.godRays.alpha * 0.45})`);
            g.addColorStop(1, 'rgba(255, 210, 120, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(560, -28);
            ctx.lineTo(560, 28);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // 2. 常驻电影微尘与飘落花瓣
      for (const a of this.ambient) {
        if (this.act === 0 || this.act === 2 || this.act === 3) {
          a.y += a.speed * dt;
          a.x += Math.sin(this.time + a.phase) * 0.01 * dt;
          a.rot += a.vrot * dt;
          if (a.y > 1.05) { a.y = -0.05; a.x = Math.random(); }
          const pColor = this.act === 2 ? '#F46E66' : (this.act === 0 ? '#FFB5BC' : '#FFE8A8');
          this.drawPetal(ctx, a.x * this.width, a.y * this.height, a.size, a.rot, pColor, 0.55);
        } else {
          a.y -= a.speed * 0.55 * dt;
          if (a.y < -0.04) { a.y = 1.04; a.x = Math.random(); }
          const alpha = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(this.time * 2.2 + a.phase));
          ctx.fillStyle = `rgba(255, 232, 168, ${alpha})`;
          ctx.beginPath();
          ctx.arc((a.x + Math.sin(this.time + a.phase) * 0.008) * this.width, a.y * this.height, a.size * 0.36, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. 幕 2 专属：双尾发光骨骼灵鲤循指尖游弋 & 按住成太极双鱼阵！
      if (this.act === 2) {
        const orbitR = this.koiOrbitMode ? 72 : 118;
        const orbitSpd = this.koiOrbitMode ? 2.6 : 1.15;

        if (this.koiOrbitMode) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 243, 204, 0.28)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(this.pointer.x, this.pointer.y, orbitR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        for (const koi of this.spiritKois) {
          koi.phase += dt * (this.koiOrbitMode ? 8 : 5.4);
          const angGoal = this.time * orbitSpd + koi.orbitOffset;
          const gx = this.pointer.x + Math.cos(angGoal) * orbitR;
          const gy = this.pointer.y + Math.sin(angGoal) * orbitR * 0.72;
          const desiredAng = Math.atan2(gy - koi.y, gx - koi.x);

          let diff = desiredAng - koi.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          koi.angle += diff * 0.095;

          const spd = this.koiOrbitMode ? 4.4 : 2.6;
          koi.x += Math.cos(koi.angle) * spd;
          koi.y += Math.sin(koi.angle) * spd;

          koi.segs[0].x = koi.x;
          koi.segs[0].y = koi.y;
          for (let k = 1; k < koi.segs.length; k++) {
            const prev = koi.segs[k - 1];
            const cur = koi.segs[k];
            const baseA = Math.atan2(cur.y - prev.y, cur.x - prev.x);
            const sway = Math.sin(koi.phase - k * 0.55) * 0.055 * (k / koi.segs.length);
            cur.x = prev.x + Math.cos(baseA + sway) * 8.2;
            cur.y = prev.y + Math.sin(baseA + sway) * 8.2;
          }
          this.drawSpiritKoi(ctx, koi);
        }
      }

      // 4. 幕 3 专属：用户亲手凌空织就的敦煌飘动彩绸
      if (this.act === 3) {
        for (let i = this.wovenRibbons.length - 1; i >= 0; i--) {
          const rb = this.wovenRibbons[i];
          for (let k = 0; k < rb.pts.length; k++) {
            const pt = rb.pts[k];
            pt.x += Math.sin(this.time * 2.2 + k * 0.25 + rb.phase) * 0.55;
            pt.y += pt.vy;
          }
          if (!rb.drawing) rb.life -= dt * 0.14;
          this.drawWovenRibbon(ctx, rb);
          if (rb.life <= 0) this.wovenRibbons.splice(i, 1);
        }
      }

      // 5. 幕 4 专属：真实升空礼花弹 + 湖面倒影光斑 + 祈愿天灯
      if (this.act === 4) {
        // 湖面倒影闪斑
        const waterY = this.height * 0.72;
        for (let i = this.waterGlows.length - 1; i >= 0; i--) {
          const wg = this.waterGlows[i];
          wg.alpha -= dt * 0.5;
          if (wg.alpha <= 0) { this.waterGlows.splice(i, 1); continue; }
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const grad = ctx.createRadialGradient(wg.x, waterY + 60, 10, wg.x, waterY + 60, wg.width);
          grad.addColorStop(0, wg.color);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = wg.alpha * 0.45;
          ctx.fillStyle = grad;
          ctx.fillRect(wg.x - wg.width, waterY, wg.width * 2, this.height - waterY);
          ctx.restore();
        }

        // 升空礼花弹
        for (let i = this.rockets.length - 1; i >= 0; i--) {
          const rk = this.rockets[i];
          rk.trail.push({ x: rk.x, y: rk.y });
          if (rk.trail.length > 14) rk.trail.shift();
          rk.x += rk.vx;
          rk.y += rk.vy;

          ctx.save();
          ctx.strokeStyle = '#FFF3CC';
          ctx.lineWidth = 2.4;
          ctx.shadowColor = '#ECC776';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          rk.trail.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.stroke();
          ctx.restore();

          if (rk.y <= rk.ty) {
            this.explodeFirework(rk.x, rk.y);
            this.rockets.splice(i, 1);
          }
        }

        // 升空天灯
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

      // 6. 鎏金涟漪环
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += rp.thin ? 2.5 : 3.4;
        rp.alpha = Math.max(0, 1 - rp.r / rp.maxR) * (rp.thin ? 0.56 : 0.85);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 243, 204, ${rp.alpha})`;
        ctx.lineWidth = rp.thin ? 1.1 : 2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (rp.r >= rp.maxR) this.ripples.splice(i, 1);
      }

      // 7. 拖尾流光粒子与花瓣
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.974;
        if (p.rot !== undefined) p.rot += p.vrot;
        p.life -= dt * (p.kind === 'trail' ? 0.65 : 0.6);
        if (p.life <= 0) { this.particles.splice(i, 1); continue; }

        if (p.kind === 'petal') {
          this.drawPetal(ctx, p.x, p.y, p.size, p.rot, p.color, p.life);
        } else {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(p.px - p.vx * 2.5, p.py - p.vy * 2.5);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  window.RuiCinemaFX = RuiCinemaFX;
})();
