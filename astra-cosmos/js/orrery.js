/**
 * 星穹 · ASTRA — 时间可逆黄铜太阳系浑天星盘 (Celestial Orrery)
 * 支持：6大行星精确角速度公转、地球月球双体、土星光环、时间流速(倒流/静止/20×加速)、
 * 点击锁定聚焦行星、以及「星盘正视 / 3D 倾斜黄道视角」丝滑过渡。
 */

const PLANETS = [
  {
    id: 'mercury',
    code: 'BODY 01 // MERCURY',
    name: '水星 · 辰星',
    orbitR: 0.16,
    speed: 2.35,
    size: 4.5,
    color: '#C2B7A6',
    period: '87.97 地球日',
    dist: '0.39 AU',
    note: '距恒星最近的行者，以最轻盈迅捷的步履贴近炽热日冕疾驰。',
  },
  {
    id: 'venus',
    code: 'BODY 02 // VENUS',
    name: '金星 · 太白',
    orbitR: 0.25,
    speed: 1.52,
    size: 6.5,
    color: '#E6C891',
    period: '224.7 地球日',
    dist: '0.72 AU',
    note: '包裹在浓密琥珀云海中的晨昏之星，自东向西独行逆转。',
  },
  {
    id: 'earth',
    code: 'BODY 03 // TERRA',
    name: '地球 · 蔚蓝家园',
    orbitR: 0.36,
    speed: 1.0,
    size: 7.5,
    color: '#6BB3E8',
    hasMoon: true,
    period: '365.25 地球日',
    dist: '1.00 AU',
    note: '悬浮在太阳光束中的一粒微尘，承载着潮汐、四季与仰望星空的目光。',
  },
  {
    id: 'mars',
    code: 'BODY 04 // MARS',
    name: '火星 · 荧惑',
    orbitR: 0.47,
    speed: 0.68,
    size: 6,
    color: '#D47353',
    period: '686.98 地球日',
    dist: '1.52 AU',
    note: '赤红铁锈沙原与古老峡谷静卧于稀薄大气之下，遥望远方小行星带。',
  },
  {
    id: 'jupiter',
    code: 'BODY 05 // JUPITER',
    name: '木星 · 岁星',
    orbitR: 0.65,
    speed: 0.36,
    size: 12.5,
    color: '#D9B186',
    period: '11.86 地球年',
    dist: '5.20 AU',
    note: '气态巨行星的王者，以磅礴引力守护着内太阳系的轨道秩序。',
  },
  {
    id: 'saturn',
    code: 'BODY 06 // SATURN',
    name: '土星 · 镇星',
    orbitR: 0.84,
    speed: 0.22,
    size: 10.5,
    color: '#E5CFA0',
    hasRing: true,
    period: '29.45 地球年',
    dist: '9.58 AU',
    note: '亿万冰晶碎粒织就的璀璨光环，是宇宙中最具建筑美学的星体。',
  },
];

export class CelestialOrrery {
  constructor() {
    this.canvas = document.getElementById('orrery-canvas');
    this.ctx = this.canvas?.getContext('2d');

    this.elCode = document.getElementById('planet-code');
    this.elName = document.getElementById('planet-name');
    this.elNote = document.getElementById('planet-note');
    this.elPeriod = document.getElementById('planet-period');
    this.elDist = document.getElementById('planet-dist');
    this.hudEl = document.getElementById('orrery-hud');

    this.speedRange = document.getElementById('orrery-speed');
    this.speedOut = document.getElementById('orrery-speed-val');
    this.tiltBtn = document.getElementById('orrery-tilt-btn');

    this.w = 0;
    this.h = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.timeScale = 2.0; // -10 ~ +20
    this.simTime = 12.4;
    this.tilt = 1.0;
    this.targetTilt = 1.0; // 1.0 正视 | 0.56 3D 倾斜黄道
    this.selectedId = 'earth';
    this.planetPositions = [];
    this.visible = true;

    this.init();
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
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    this.speedRange?.addEventListener('input', () => {
      this.timeScale = Number(this.speedRange.value);
      const sign = this.timeScale > 0 ? '+' : '';
      if (this.speedOut) {
        this.speedOut.textContent = this.timeScale === 0 ? '0.0× 静止' : `${sign}${this.timeScale.toFixed(1)}×`;
      }
      if (this.hudEl) {
        this.hudEl.textContent = `ORRERY // RATE ${sign}${this.timeScale.toFixed(1)}X · ${this.targetTilt < 0.8 ? 'ECLIPTIC 3D' : 'ZENITH TOP'}`;
      }
    });

    this.tiltBtn?.addEventListener('click', () => {
      const isTilted = this.targetTilt < 0.8;
      this.targetTilt = isTilted ? 1.0 : 0.54;
      this.tiltBtn.textContent = isTilted ? '切换 3D 倾斜黄道' : '切回正视星盘';
      this.tiltBtn.classList.toggle('is-active', !isTilted);
      if (this.hudEl) {
        const sign = this.timeScale > 0 ? '+' : '';
        this.hudEl.textContent = `ORRERY // RATE ${sign}${this.timeScale.toFixed(1)}X · ${this.targetTilt < 0.8 ? 'ECLIPTIC 3D' : 'ZENITH TOP'}`;
      }
    });

    document.querySelectorAll('[data-planet]').forEach((btn) => {
      btn.addEventListener('click', () => this.selectPlanet(btn.dataset.planet));
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      for (const pos of this.planetPositions) {
        if (Math.hypot(pos.x - x, pos.y - y) < 22) {
          this.selectPlanet(pos.id);
          break;
        }
      }
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
      });
      io.observe(this.canvas);
    }

    this.selectPlanet(this.selectedId);
    this.loop();
  }

  selectPlanet(id) {
    const p = PLANETS.find((item) => item.id === id);
    if (!p) return;
    this.selectedId = id;
    if (this.elCode) this.elCode.textContent = p.code;
    if (this.elName) this.elName.textContent = p.name;
    if (this.elNote) this.elNote.textContent = p.note;
    if (this.elPeriod) this.elPeriod.textContent = p.period;
    if (this.elDist) this.elDist.textContent = p.dist;

    document.querySelectorAll('[data-planet]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.planet === id);
    });
  }

  render() {
    if (!this.ctx) return;
    this.simTime += 0.0085 * this.timeScale;
    this.tilt += (this.targetTilt - this.tilt) * 0.075;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    const cx = this.w / 2;
    const cy = this.h / 2;
    const maxR = Math.min(this.w, this.h) * 0.45;

    // 外圈 360° 精密黄铜刻度盘
    ctx.save();
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, maxR * 0.96, maxR * 0.96 * this.tilt, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const inner = deg % 45 === 0 ? 0.91 : 0.94;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * maxR * inner, cy + Math.sin(rad) * maxR * inner * this.tilt);
      ctx.lineTo(cx + Math.cos(rad) * maxR * 0.96, cy + Math.sin(rad) * maxR * 0.96 * this.tilt);
      ctx.stroke();
    }

    // 中心恒星日核
    const sunGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34);
    sunGrad.addColorStop(0, '#FFF8DF');
    sunGrad.addColorStop(0.32, '#F0C774');
    sunGrad.addColorStop(0.7, 'rgba(212, 145, 68, 0.25)');
    sunGrad.addColorStop(1, 'rgba(212, 145, 68, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();

    // 绘制各行星轨道与天体
    this.planetPositions = [];
    for (const p of PLANETS) {
      const rx = maxR * p.orbitR;
      const ry = rx * this.tilt;
      const isSelected = p.id === this.selectedId;

      ctx.strokeStyle = isSelected ? 'rgba(235, 208, 155, 0.56)' : 'rgba(212, 175, 106, 0.18)';
      ctx.lineWidth = isSelected ? 1.4 : 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      const angle = this.simTime * p.speed + p.orbitR * 12;
      const px = cx + Math.cos(angle) * rx;
      const py = cy + Math.sin(angle) * ry;
      this.planetPositions.push({ id: p.id, x: px, y: py });

      // 柔和轨道尾迹弧
      const trailDir = this.timeScale >= 0 ? -1 : 1;
      ctx.strokeStyle = isSelected ? 'rgba(235, 208, 155, 0.5)' : 'rgba(180, 198, 224, 0.22)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) {
        const a = angle + trailDir * k * 0.045;
        const tx = cx + Math.cos(a) * rx;
        const ty = cy + Math.sin(a) * ry;
        if (k === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.stroke();

      // 土星光环
      if (p.hasRing) {
        ctx.strokeStyle = 'rgba(235, 208, 155, 0.72)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(px, py, p.size * 1.95, p.size * 0.72, -0.35, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 行星本体
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();

      // 地球伴星月球
      if (p.hasMoon) {
        const mAngle = this.simTime * 8.5;
        const mx = px + Math.cos(mAngle) * 14;
        const my = py + Math.sin(mAngle) * 14 * this.tilt;
        ctx.fillStyle = '#E8E4D8';
        ctx.beginPath();
        ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 选中金色聚焦准星环
      if (isSelected) {
        ctx.strokeStyle = '#EBD09B';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, p.size + 7, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  loop() {
    if (this.visible) this.render();
    requestAnimationFrame(() => this.loop());
  }
}
