/**
 * 星穹 · ASTRA — 真实光学月相盈亏演进仪 (Interactive Lunar Phase Dial)
 * 程序化生成柔和月海环形山贴图，通过球面晨昏线算法实时渲染 0~1 全周期月相，
 * 并可严格按照真实日期计算今晚天空的月相与照亮百分比。
 */

const SYNODIC_MONTH = 29.530588853;
const REF_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14, 0);

function describePhase(phase) {
  if (phase < 0.03 || phase >= 0.97) {
    return { name: '新月 · 朔', en: 'NEW MOON', poem: '月轮隐入深空暗幕，万物于无光处积蓄新生。' };
  }
  if (phase < 0.22) {
    return { name: '蛾眉月', en: 'WAXING CRESCENT', poem: '一弯细银初悬西天，如古老星盘上刚落下的微弧。' };
  }
  if (phase < 0.28) {
    return { name: '上弦月', en: 'FIRST QUARTER', poem: '明暗平分苍穹，半轮清辉静照子夜观星台。' };
  }
  if (phase < 0.47) {
    return { name: '盈凸月', en: 'WAXING GIBBOUS', poem: '银辉渐满，月海脉络在柔和暮光中愈发清晰。' };
  }
  if (phase < 0.53) {
    return { name: '满月 · 望', en: 'FULL MOON', poem: '清辉万里无尘，整轮玉盘如悬浮在天鹅绒夜幕的明镜。' };
  }
  if (phase < 0.72) {
    return { name: '亏凸月', en: 'WANING GIBBOUS', poem: '圆满之后徐徐敛光，晨昏线自东缘温柔漫过月海。' };
  }
  if (phase < 0.78) {
    return { name: '下弦月', en: 'LAST QUARTER', poem: '破晓前悬于中天的半弦月，伴随微蓝黎明静静西沉。' };
  }
  return { name: '残月 · 晦', en: 'WANING CRESCENT', poem: '仅余一线微光告别长夜，静候下一次朔望轮回。' };
}

export class LunarPhaseDial {
  constructor({ onToast } = {}) {
    this.onToast = onToast;
    this.canvas = document.getElementById('lunar-canvas');
    this.ctx = this.canvas?.getContext('2d');
    this.range = document.getElementById('lunar-range');

    this.elName = document.getElementById('lunar-phase-name');
    this.elSub = document.getElementById('lunar-phase-sub');
    this.elPoem = document.getElementById('lunar-poem');
    this.elIllum = document.getElementById('lunar-illum');
    this.elAge = document.getElementById('lunar-age');
    this.elLunarDay = document.getElementById('lunar-day');

    this.phase = this.computeTodayPhase();
    this.targetPhase = this.phase;
    this.moonTex = null;

    this.buildMoonTexture();
    this.bindEvents();
    this.syncUI(this.phase);
    this.loop();
  }

  computeTodayPhase() {
    const diffDays = (Date.now() - REF_NEW_MOON_UTC) / 86400000;
    return ((diffDays % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH / SYNODIC_MONTH;
  }

  /** 离屏绘制细腻柔和的月海与微环形山肌理 */
  buildMoonTexture() {
    const s = 420;
    const off = document.createElement('canvas');
    off.width = s;
    off.height = s;
    const c = off.getContext('2d');
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.42;

    c.save();
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.clip();

    const base = c.createRadialGradient(cx - r * 0.22, cy - r * 0.22, r * 0.1, cx, cy, r);
    base.addColorStop(0, '#FBF7EC');
    base.addColorStop(0.7, '#DED7C6');
    base.addColorStop(1, '#B8B0A0');
    c.fillStyle = base;
    c.fillRect(0, 0, s, s);

    // 柔和月海暗斑（静海、澄海、风暴洋意象）
    const maria = [
      [-0.25, -0.18, 0.34, 0.14],
      [0.2, -0.22, 0.26, 0.15],
      [0.34, 0.05, 0.22, 0.13],
      [-0.36, 0.2, 0.24, 0.11],
      [0.05, 0.12, 0.18, 0.1],
      [-0.08, -0.35, 0.19, 0.12],
    ];
    maria.forEach(([ox, oy, rad, alpha]) => {
      const mx = cx + ox * r;
      const my = cy + oy * r;
      const mr = rad * r;
      const g = c.createRadialGradient(mx, my, 0, mx, my, mr);
      g.addColorStop(0, `rgba(92, 96, 108, ${alpha})`);
      g.addColorStop(1, 'rgba(92, 96, 108, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(mx, my, mr, 0, Math.PI * 2);
      c.fill();
    });

    // 精致微环形山轮廓
    const craters = [
      [0.14, 0.44, 0.06],
      [-0.18, -0.04, 0.05],
      [0.28, -0.32, 0.04],
      [-0.32, 0.06, 0.045],
      [0.02, -0.16, 0.035],
    ];
    craters.forEach(([ox, oy, rad]) => {
      c.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(cx + ox * r, cy + oy * r, rad * r, 0, Math.PI * 2);
      c.stroke();
    });

    c.restore();
    this.moonTex = off;
  }

  syncUI(p) {
    const info = describePhase(p);
    const illum = Math.round(((1 - Math.cos(p * Math.PI * 2)) / 2) * 100);
    const ageDays = (p * SYNODIC_MONTH).toFixed(1);
    const lunarDayNum = Math.min(30, Math.max(1, Math.round(p * 29) + 1));

    if (this.elName) this.elName.textContent = info.name;
    if (this.elSub) this.elSub.textContent = `${info.en} // PHASE ${(p * 360).toFixed(0)}°`;
    if (this.elPoem) this.elPoem.textContent = info.poem;
    if (this.elIllum) this.elIllum.textContent = `${illum}%`;
    if (this.elAge) this.elAge.textContent = `${ageDays} d`;
    if (this.elLunarDay) this.elLunarDay.textContent = `农历第 ${lunarDayNum} 日`;
    if (this.range) this.range.value = String(Math.round(p * 100));
  }

  bindEvents() {
    this.range?.addEventListener('input', () => {
      this.targetPhase = Number(this.range.value) / 100;
      this.phase = this.targetPhase;
      this.syncUI(this.phase);
    });

    // 支持直接在月球画布上左右拖动拨动月相
    if (this.canvas) {
      let dragging = false;
      let startX = 0;
      let startPhase = 0;

      this.canvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dragging = true;
        startX = e.clientX;
        startPhase = this.phase;
      });

      window.addEventListener(
        'pointermove',
        (e) => {
          if (!dragging) return;
          const dx = e.clientX - startX;
          let next = (startPhase + dx / 260) % 1;
          if (next < 0) next += 1;
          this.phase = next;
          this.targetPhase = next;
          this.syncUI(next);
        },
        { passive: true }
      );

      window.addEventListener('pointerup', () => {
        dragging = false;
      });
    }

    document.getElementById('lunar-today-btn')?.addEventListener('click', () => {
      this.targetPhase = this.computeTodayPhase();
      this.onToast?.('已校准至今日实时天文月相');
    });

    document.getElementById('lunar-full-btn')?.addEventListener('click', () => {
      this.targetPhase = 0.5;
    });

    document.getElementById('lunar-crescent-btn')?.addEventListener('click', () => {
      this.targetPhase = 0.14;
    });
  }

  renderMoon() {
    if (!this.canvas || !this.ctx || !this.moonTex) return;
    const size = 340;
    if (this.canvas.width !== size) {
      this.canvas.width = size;
      this.canvas.height = size;
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.38;
    const illum = (1 - Math.cos(this.phase * Math.PI * 2)) / 2;

    // 外圈柔月晕与极细黄铜刻度环
    const halo = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.48);
    halo.addColorStop(0, `rgba(244, 239, 228, ${(0.06 + illum * 0.2).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(244, 239, 228, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.48, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(212, 175, 106, 0.26)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.14, 0, Math.PI * 2);
    ctx.stroke();

    // 绘制满月基础肌理
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.drawImage(this.moonTex, cx - r / 0.42 * 0.5, cy - r / 0.42 * 0.5, r / 0.42, r / 0.42);

    // 精准球面晨昏暗影遮罩（保留微弱地球照亮暗面地光 8%）
    const p = this.phase;
    const cosPhi = Math.cos(p * Math.PI * 2); // 1(新月) -> -1(满月) -> 1
    const shadowColor = 'rgba(7, 11, 20, 0.91)';

    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    if (p <= 0.5) {
      // 盈月：左半暗，右半亮
      ctx.arc(cx, cy, r + 1, Math.PI / 2, (Math.PI * 3) / 2, false);
      ctx.ellipse(cx, cy, Math.abs(cosPhi) * r, r + 1, 0, -Math.PI / 2, Math.PI / 2, cosPhi < 0);
    } else {
      // 亏月：右半暗，左半亮
      ctx.arc(cx, cy, r + 1, -Math.PI / 2, Math.PI / 2, false);
      ctx.ellipse(cx, cy, Math.abs(cosPhi) * r, r + 1, 0, Math.PI / 2, (Math.PI * 3) / 2, cosPhi < 0);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  loop() {
    const diff = this.targetPhase - this.phase;
    if (Math.abs(diff) > 0.001) {
      this.phase += diff * 0.09;
      this.syncUI(this.phase);
    }
    this.renderMoon();
    requestAnimationFrame(() => this.loop());
  }
}
