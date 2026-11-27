/**
 * SOLA · 素境 — 首屏物理光影与参数化秩序画布引擎
 * 设计意图：摒弃喧闹粒子，以柔和焦散光晕 + 建筑等高丝线 + 光标弹性场 + 点击涟漪，
 * 营造如阳光落于石膏与磨砂玻璃之上的高级静谧交互体验。
 */

const PALETTES = {
  alabaster: {
    bg: [245, 243, 239],
    glowPrimary: [184, 146, 104],
    glowSecondary: [216, 198, 174],
    line: [23, 22, 20],
    lineAlpha: 0.085,
    accent: [158, 123, 86],
    rippleAlpha: 0.34,
  },
  obsidian: {
    bg: [14, 14, 16],
    glowPrimary: [200, 165, 126],
    glowSecondary: [110, 96, 84],
    line: [242, 239, 233],
    lineAlpha: 0.095,
    accent: [200, 165, 126],
    rippleAlpha: 0.44,
  },
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRGB(current, target, t) {
  current[0] = lerp(current[0], target[0], t);
  current[1] = lerp(current[1], target[1], t);
  current[2] = lerp(current[2], target[2], t);
}

export class LuminousField {
  constructor(canvas, { onTelemetry } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.onTelemetry = onTelemetry;

    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.theme = 'alabaster';
    this.current = {
      bg: [...PALETTES.alabaster.bg],
      glowPrimary: [...PALETTES.alabaster.glowPrimary],
      glowSecondary: [...PALETTES.alabaster.glowSecondary],
      line: [...PALETTES.alabaster.line],
      lineAlpha: PALETTES.alabaster.lineAlpha,
      accent: [...PALETTES.alabaster.accent],
      rippleAlpha: PALETTES.alabaster.rippleAlpha,
    };

    this.pointer = {
      x: 0.62,
      y: 0.44,
      targetX: 0.62,
      targetY: 0.44,
      velocity: 0,
      active: false,
    };

    this.ripples = [];
    this.time = 0;
    this.rafId = null;
    this.isVisible = true;
    this.lastTelemetryTick = 0;

    this.handleResize = this.resize.bind(this);
    this.handlePointerMove = this.onPointerMove.bind(this);
    this.handlePointerDown = this.onPointerDown.bind(this);
    this.handlePointerLeave = this.onPointerLeave.bind(this);

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', this.handleResize, { passive: true });
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    document.addEventListener('pointerleave', this.handlePointerLeave);

    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          this.isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.02 }
      );
      this.observer.observe(this.canvas);
    }

    this.loop();
  }

  setTheme(theme) {
    this.theme = PALETTES[theme] ? theme : 'alabaster';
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

  onPointerMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    if (event.clientY > rect.bottom + 80) return;

    const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / this.width));
    const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / this.height));

    const dx = nx - this.pointer.targetX;
    const dy = ny - this.pointer.targetY;
    this.pointer.velocity = Math.min(1, Math.hypot(dx, dy) * 18);
    this.pointer.targetX = nx;
    this.pointer.targetY = ny;
    this.pointer.active = true;
  }

  onPointerDown(event) {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    this.spawnRipple(x, y);
  }

  onPointerLeave() {
    this.pointer.active = false;
  }

  spawnRipple(x, y) {
    this.ripples.push({
      x,
      y,
      radius: 8,
      maxRadius: Math.max(this.width, this.height) * 0.44,
      life: 1,
    });
    if (this.ripples.length > 5) {
      this.ripples.shift();
    }
  }

  updateThemeColors() {
    const target = PALETTES[this.theme];
    const speed = 0.075;
    lerpRGB(this.current.bg, target.bg, speed);
    lerpRGB(this.current.glowPrimary, target.glowPrimary, speed);
    lerpRGB(this.current.glowSecondary, target.glowSecondary, speed);
    lerpRGB(this.current.line, target.line, speed);
    lerpRGB(this.current.accent, target.accent, speed);
    this.current.lineAlpha = lerp(this.current.lineAlpha, target.lineAlpha, speed);
    this.current.rippleAlpha = lerp(this.current.rippleAlpha, target.rippleAlpha, speed);
  }

  drawAmbientGlows(px, py) {
    const ctx = this.ctx;
    const { glowPrimary, glowSecondary } = this.current;

    // 随光标柔缓跟进的主暖光晕
    const mainRadius = Math.max(this.width, this.height) * 0.56;
    const g1 = ctx.createRadialGradient(px, py, 0, px, py, mainRadius);
    const primaryAlpha = this.theme === 'obsidian' ? 0.22 : 0.24;
    g1.addColorStop(0, `rgba(${glowPrimary[0] | 0}, ${glowPrimary[1] | 0}, ${glowPrimary[2] | 0}, ${primaryAlpha})`);
    g1.addColorStop(0.45, `rgba(${glowSecondary[0] | 0}, ${glowSecondary[1] | 0}, ${glowSecondary[2] | 0}, ${primaryAlpha * 0.42})`);
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, this.width, this.height);

    // 慢呼吸的远景对称建筑天光
    const driftX = this.width * (0.76 + Math.sin(this.time * 0.26) * 0.06);
    const driftY = this.height * (0.28 + Math.cos(this.time * 0.21) * 0.06);
    const secRadius = Math.max(this.width, this.height) * 0.48;
    const g2 = ctx.createRadialGradient(driftX, driftY, 0, driftX, driftY, secRadius);
    const secAlpha = this.theme === 'obsidian' ? 0.14 : 0.2;
    g2.addColorStop(0, `rgba(${glowSecondary[0] | 0}, ${glowSecondary[1] | 0}, ${glowSecondary[2] | 0}, ${secAlpha})`);
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawFlowRibbons(px, py) {
    const ctx = this.ctx;
    const { line, accent, lineAlpha } = this.current;
    const ribbonCount = 15;
    const segments = 56;
    const influenceRadius = Math.min(this.width, this.height) * 0.42;

    ctx.lineWidth = 1;

    for (let r = 0; r < ribbonCount; r++) {
      const ratio = r / (ribbonCount - 1);
      const baseY = this.height * (0.14 + ratio * 0.76);
      const isAccentRibbon = r === 5 || r === 9;

      ctx.beginPath();
      for (let s = 0; s <= segments; s++) {
        const u = s / segments;
        const x = u * this.width;

        // 温润有序的双谐波流动曲线
        const wave =
          Math.sin(u * 4.2 + this.time * 0.42 + r * 0.42) * 18 +
          Math.cos(u * 2.1 - this.time * 0.28 + r * 0.25) * 14;

        let y = baseY + wave;

        // 光标柔和引力/排斥弯曲场
        const dx = x - px;
        const dy = y - py;
        const dist = Math.hypot(dx, dy);
        if (dist < influenceRadius) {
          const force = Math.pow(1 - dist / influenceRadius, 2);
          const bend = Math.sin(force * Math.PI) * 44 * (dy >= 0 ? 1 : -1);
          y += bend;
        }

        // 点击涟漪对丝线的微扰
        for (let k = 0; k < this.ripples.length; k++) {
          const rp = this.ripples[k];
          const rdx = x - rp.x;
          const rdy = y - rp.y;
          const rDist = Math.hypot(rdx, rdy);
          const band = Math.abs(rDist - rp.radius);
          if (band < 70) {
            const amp = (1 - band / 70) * rp.life * 16;
            y += Math.sin((band / 70) * Math.PI) * amp * (rdy >= 0 ? 1 : -1);
          }
        }

        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      if (isAccentRibbon) {
        ctx.strokeStyle = `rgba(${accent[0] | 0}, ${accent[1] | 0}, ${accent[2] | 0}, ${lineAlpha * 2.4})`;
      } else {
        const fade = 1 - Math.abs(ratio - 0.5) * 1.1;
        ctx.strokeStyle = `rgba(${line[0] | 0}, ${line[1] | 0}, ${line[2] | 0}, ${lineAlpha * Math.max(0.25, fade)})`;
      }
      ctx.stroke();
    }
  }

  drawReticleAndRipples(px, py) {
    const ctx = this.ctx;
    const { accent, line, rippleAlpha } = this.current;

    // 极微弱的建筑黄金十字辅助线，聚焦光标
    const crossAlpha = this.theme === 'obsidian' ? 0.08 : 0.065;
    ctx.strokeStyle = `rgba(${line[0] | 0}, ${line[1] | 0}, ${line[2] | 0}, ${crossAlpha})`;
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, this.height);
    ctx.moveTo(0, py);
    ctx.lineTo(this.width, py);
    ctx.stroke();

    // 柔和中心光核圆环
    ctx.beginPath();
    ctx.arc(px, py, 24 + this.pointer.velocity * 12, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${accent[0] | 0}, ${accent[1] | 0}, ${accent[2] | 0}, 0.28)`;
    ctx.stroke();

    // 更新并绘制点击光学涟漪
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.radius += (rp.maxRadius - rp.radius) * 0.045 + 1.4;
      rp.life *= 0.968;

      if (rp.life < 0.015) {
        this.ripples.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${accent[0] | 0}, ${accent[1] | 0}, ${accent[2] | 0}, ${rp.life * rippleAlpha})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  renderFrame() {
    this.time += 0.014;
    this.updateThemeColors();

    // 无指针操作时优雅自主缓动呼吸
    if (!this.pointer.active) {
      this.pointer.targetX = 0.64 + Math.sin(this.time * 0.34) * 0.08;
      this.pointer.targetY = 0.44 + Math.cos(this.time * 0.28) * 0.07;
    }

    this.pointer.x = lerp(this.pointer.x, this.pointer.targetX, 0.065);
    this.pointer.y = lerp(this.pointer.y, this.pointer.targetY, 0.065);
    this.pointer.velocity *= 0.92;

    const px = this.pointer.x * this.width;
    const py = this.pointer.y * this.height;

    const { bg } = this.current;
    this.ctx.fillStyle = `rgb(${bg[0] | 0}, ${bg[1] | 0}, ${bg[2] | 0})`;
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.drawAmbientGlows(px, py);
    this.drawFlowRibbons(px, py);
    this.drawReticleAndRipples(px, py);

    // 节流回调实时光学遥测数据
    const now = performance.now();
    if (this.onTelemetry && now - this.lastTelemetryTick > 90) {
      this.lastTelemetryTick = now;
      const luxBase = this.theme === 'obsidian' ? 28 : 76;
      const lux = Math.round(luxBase + (1 - this.pointer.y) * 18 + this.pointer.velocity * 12);
      this.onTelemetry({
        x: this.pointer.x.toFixed(2),
        y: this.pointer.y.toFixed(2),
        lux: `${lux} lx`,
      });
    }
  }

  loop() {
    if (this.isVisible) {
      this.renderFrame();
    }
    this.rafId = requestAnimationFrame(() => this.loop());
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    document.removeEventListener('pointerleave', this.handlePointerLeave);
    if (this.observer) this.observer.disconnect();
  }
}
