/**
 * 幕 04 · FLIP-DOT WALL（丝绒碳黑 · 3D 机械翻牌矩阵墙）
 * 数百枚双面电磁圆片物理翻转 + 实时点阵时钟 / 触控涟漪 / 机械浪潮 / 自由涂鸦
 */
(function () {
  window.KinetaEngines = window.KinetaEngines || {};

  // 经典 5×7 点阵数字与冒号（供实时机械翻牌时钟使用）
  const FONT_5X7 = {
    '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
    '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
    '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
    ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'],
  };

  class FlipDotEngine {
    constructor(canvas, hudEl) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.hudEl = hudEl;

      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.active = false;
      this.rafId = null;

      this.mode = 'clock'; // clock | ripple | wave | draw
      this.soundOn = false;
      this.audioCtx = null;
      this.lastClickSound = 0;

      this.cols = 34;
      this.rows = 17;
      this.dots = [];
      this.ripples = [];
      this.sweepX = -999;
      this.time = 0;

      this.pointer = { x: -999, y: -999, down: false, inside: false };

      this.bindEvents();
    }

    buildGrid() {
      if (!this.width || !this.height || this.width < 120) return;
      const pitch = Math.max(24, Math.min(34, Math.floor(this.width / 34)));
      const nextCols = Math.max(20, Math.floor((this.width - 44) / pitch));
      const nextRows = Math.max(11, Math.floor((this.height - 44) / pitch));
      const gridW = nextCols * pitch;
      const gridH = nextRows * pitch;
      const startX = (this.width - gridW) / 2 + pitch / 2;
      const startY = (this.height - gridH) / 2 + pitch / 2;

      this.pitch = pitch;
      this.radius = pitch * 0.4;

      // 若行列数一致，仅更新坐标不重置翻片状态，避免展开过渡期间反复清零闪烁
      if (this.dots.length === nextCols * nextRows && this.cols === nextCols && this.rows === nextRows) {
        let idx = 0;
        for (let r = 0; r < nextRows; r++) {
          for (let c = 0; c < nextCols; c++) {
            this.dots[idx].x = startX + c * pitch;
            this.dots[idx].y = startY + r * pitch;
            idx++;
          }
        }
        return;
      }

      this.cols = nextCols;
      this.rows = nextRows;
      this.dots = [];

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          this.dots.push({
            r,
            c,
            x: startX + c * pitch,
            y: startY + r * pitch,
            val: 0,      // 当前翻转值 0 (碳黑) -> 1 (荧光白)
            target: 0,   // 目标值
            boost: 0,    // 指针瞬时激发态
            drawn: 0,    // 自由涂鸦记忆态
          });
        }
      }

      // 立即按当前时钟或波浪预填初态，确保展开首帧就能立刻看见内容
      if (this.mode === 'clock') {
        this.applyClockTargets();
        for (const d of this.dots) d.val = d.target * 0.85;
      }
    }

    playTick(intensity = 1) {
      if (!this.soundOn) return;
      const now = performance.now();
      if (now - this.lastClickSound < 38) return;
      this.lastClickSound = now;

      try {
        if (!this.audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.audioCtx = new AC();
        }
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();

        const t = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(920 + Math.random() * 480, t);
        osc.frequency.exponentialRampToValueAtTime(180, t + 0.022);

        gain.gain.setValueAtTime(0.032 * Math.min(1, intensity), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.026);
      } catch (_) {
        // 忽略受限浏览器音频异常
      }
    }

    triggerSweep() {
      this.sweepX = -80;
      if (this.mode === 'draw') {
        for (const d of this.dots) d.drawn = 0;
      }
      this.playTick(1);
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(rect.width * this.dpr);
      this.canvas.height = Math.round(rect.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.buildGrid();
      if (this.active) this.render();
    }

    bindEvents() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };

      const paintAt = (x, y, erase = false) => {
        for (const d of this.dots) {
          if (Math.hypot(d.x - x, d.y - y) < this.pitch * 1.1) {
            d.drawn = erase ? 0 : 1;
          }
        }
      };

      this.canvas.addEventListener('pointermove', (e) => {
        const p = getPos(e);
        this.pointer.x = p.x;
        this.pointer.y = p.y;
        this.pointer.inside = true;
        if (this.mode === 'draw' && this.pointer.down) {
          paintAt(p.x, p.y, e.altKey);
        }
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        const p = getPos(e);
        this.pointer.x = p.x;
        this.pointer.y = p.y;
        this.pointer.down = true;
        if (this.mode === 'draw') {
          paintAt(p.x, p.y, e.altKey);
        } else {
          this.ripples.push({ x: p.x, y: p.y, r: 8, maxR: Math.hypot(this.width, this.height) * 0.72 });
        }
        this.playTick(1);
      });

      window.addEventListener('pointerup', () => {
        this.pointer.down = false;
      });

      this.canvas.addEventListener('pointerleave', () => {
        this.pointer.inside = false;
      });

      document.querySelectorAll('[data-flip-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-flip-mode]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          this.mode = btn.dataset.flipMode;
          this.triggerSweep();
        });
      });

      this.soundBtn = document.getElementById('btn-flip-sound');
      if (this.soundBtn) {
        this.updateSoundLabel();
        this.soundBtn.addEventListener('click', () => {
          this.soundOn = !this.soundOn;
          this.updateSoundLabel();
          this.soundBtn.classList.toggle('is-active', this.soundOn);
          if (this.soundOn) this.playTick(1);
        });
      }

      if (window.KinetaI18n && typeof window.KinetaI18n.onChange === 'function') {
        window.KinetaI18n.onChange(() => this.updateSoundLabel());
      }

      const sweepBtn = document.getElementById('btn-flip-sweep');
      if (sweepBtn) {
        sweepBtn.addEventListener('click', () => this.triggerSweep());
      }
    }

    updateSoundLabel() {
      if (!this.soundBtn) return;
      if (window.KinetaI18n && typeof window.KinetaI18n.t === 'function') {
        this.soundBtn.textContent = window.KinetaI18n.t(this.soundOn ? 'act4.soundOn' : 'act4.soundOff');
      } else {
        this.soundBtn.textContent = this.soundOn ? 'Audio: On' : 'Audio: Off';
      }
    }

    applyClockTargets() {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const hh = pad(now.getHours());
      const mm = pad(now.getMinutes());
      const ss = pad(now.getSeconds());
      const str = this.cols >= 44 ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;

      // 计算总点阵宽：每字符 5 列 + 间隔 1 列（冒号占 3 列）
      const charCols = [];
      for (const ch of str) {
        const glyph = FONT_5X7[ch] || FONT_5X7['0'];
        if (ch === ':') {
          charCols.push([0, 0, 1, 0, 1, 0, 0].map((v) => (now.getMilliseconds() < 520 ? v : 0)));
          charCols.push([0, 0, 0, 0, 0, 0, 0]);
        } else {
          for (let c = 0; c < 5; c++) {
            const colBits = [];
            for (let r = 0; r < 7; r++) colBits.push(glyph[r][c] === '1' ? 1 : 0);
            charCols.push(colBits);
          }
          charCols.push([0, 0, 0, 0, 0, 0, 0]);
        }
      }

      const textW = charCols.length - 1;
      const offsetC = Math.floor((this.cols - textW) / 2);
      const offsetR = Math.floor((this.rows - 7) / 2);

      // 底部秒钟进度条点阵
      const secBarCol = Math.floor((now.getSeconds() / 59) * (this.cols - 4)) + 2;

      for (const d of this.dots) {
        let on = 0;
        const lc = d.c - offsetC;
        const lr = d.r - offsetR;
        if (lc >= 0 && lc < textW && lr >= 0 && lr < 7) {
          on = charCols[lc][lr];
        }
        // 底行动态走秒标尺
        if (d.r === this.rows - 2 && d.c >= 2 && d.c <= secBarCol) {
          on = 1;
        }
        d.target = on;
      }
    }

    update() {
      this.time += 0.045;

      // 1. 先按模式计算每枚圆片的目标翻转态
      if (this.mode === 'clock') {
        this.applyClockTargets();
      } else if (this.mode === 'wave') {
        for (const d of this.dots) {
          const v =
            Math.sin(d.c * 0.28 - this.time * 1.55 + Math.cos(d.r * 0.24) * 1.4) +
            Math.cos(d.r * 0.34 - this.time * 0.9);
          d.target = v > 0.35 ? 1 : 0;
        }
      } else if (this.mode === 'draw') {
        for (const d of this.dots) {
          d.target = d.drawn;
        }
      } else {
        // ripple 模式默认全黑待触发
        for (const d of this.dots) d.target = 0;
      }

      // 2. 叠加扩散中的触控涟漪
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += 11;
        for (const d of this.dots) {
          const dist = Math.hypot(d.x - rp.x, d.y - rp.y);
          if (Math.abs(dist - rp.r) < this.pitch * 1.35) {
            d.boost = 1;
          }
        }
        if (rp.r > rp.maxR) this.ripples.splice(i, 1);
      }

      // 3. 叠加全屏扫翻波
      if (this.sweepX > -100 && this.sweepX < this.width + 260) {
        this.sweepX += 26;
        for (const d of this.dots) {
          const diag = d.x + d.y * 0.28;
          if (Math.abs(diag - this.sweepX) < 62) {
            d.boost = 1;
          }
        }
      }

      // 4. 指针掠过实时拨动
      if (this.pointer.inside && this.mode !== 'draw') {
        const hoverR = this.pitch * 2.55;
        for (const d of this.dots) {
          const dist = Math.hypot(d.x - this.pointer.x, d.y - this.pointer.y);
          if (dist < hoverR) {
            d.boost = Math.max(d.boost, 1 - dist / hoverR);
          }
        }
      }

      // 5. 物理阻尼插值更新每枚圆片的翻转角（干脆利落的机械翻片响应）
      let flippedCount = 0;
      for (const d of this.dots) {
        d.boost *= 0.86;
        const desired = this.mode === 'clock' && d.boost > 0.25
          ? 1 - d.target
          : Math.min(1, Math.max(d.target, d.boost > 0.22 ? 1 : 0));

        const prev = d.val;
        d.val += (desired - d.val) * 0.34;
        if (Math.abs(d.val - prev) > 0.08) flippedCount++;
      }

      if (flippedCount > 6) {
        this.playTick(Math.min(1, flippedCount / 36));
      }

      if (this.hudEl) {
        this.hudEl.textContent = `DISCS ${this.dots.length} · MODE ${this.mode.toUpperCase()}`;
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.fillStyle = '#0E0E11';
      ctx.fillRect(0, 0, this.width, this.height);

      const r = this.radius;

      for (const d of this.dots) {
        // 凹槽底座
        ctx.beginPath();
        ctx.arc(d.x, d.y, r + 1.2, 0, Math.PI * 2);
        ctx.fillStyle = '#18181E';
        ctx.fill();

        // 3D 翻面投影：val 从 0→1 对应角度 0→π
        const cosA = Math.cos(d.val * Math.PI);
        const scaleY = Math.max(0.08, Math.abs(cosA));
        const isBrightFace = cosA < 0;
        const midFlip = 1 - Math.abs(cosA); // 翻转中点为 1

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(-0.55); // 实体机械翻牌的 32° 斜轴
        ctx.scale(1, scaleY);

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);

        if (midFlip > 0.72) {
          // 翻面瞬间掠过电光柠高光切面
          ctx.fillStyle = '#D9FF00';
        } else if (isBrightFace) {
          ctx.fillStyle = '#F3F1EC';
        } else {
          ctx.fillStyle = '#23232B';
        }
        ctx.fill();

        // 圆片微弱斜轴机械高光边
        ctx.strokeStyle = isBrightFace ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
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

  window.KinetaEngines.FlipDotEngine = FlipDotEngine;
})();
