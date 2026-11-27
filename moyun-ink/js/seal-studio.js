/**
 * 墨韵 · MÒYÙN — 数字朱砂篆刻闲章工坊 (Interactive Seal Stamp Studio)
 * 支持 1~4 字专业传统篆刻排印、朱文/白文切换、方印/椭圆闲章、金石斑驳做旧、
 * 点击宣纸画笺任意位置盖章落印，以及一键导出 512×512 高清透明背景 PNG 个人电子印章。
 */

export class SealStudio {
  constructor({ onToast } = {}) {
    this.onToast = onToast;

    this.previewCanvas = document.getElementById('seal-preview-canvas');
    this.inputEl = document.getElementById('seal-text-input');
    this.weatherRange = document.getElementById('seal-weather');
    this.weatherOut = document.getElementById('seal-weather-val');
    this.sheetEl = document.getElementById('stamp-sheet-paper');
    this.stampCountEl = document.getElementById('stamp-count');

    this.state = {
      text: '素心',
      carve: 'yang',   // yang (朱文) | yin (白文)
      shape: 'square', // square (方印) | oval (椭圆闲章)
      weather: 38,     // 0 ~ 100 金石斑驳度
    };
    this.stampCount = 0;

    this.bindEvents();
    this.renderSeal(this.previewCanvas, 240);
  }

  /** 将印章绘制到指定 Canvas（可复用做预览、落印贴图、高清导出） */
  renderSeal(canvas, size = 240) {
    if (!canvas) return;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    const red = '#B83B2A';
    const chars = Array.from((this.state.text || '墨').trim()).slice(0, 4);
    if (chars.length === 0) chars.push('墨');

    const pad = size * 0.08;
    const bw = this.state.shape === 'oval' ? size * 0.62 : size - pad * 2;
    const bh = size - pad * 2;
    const bx = (size - bw) / 2;
    const by = pad;

    ctx.save();
    // 绘制印体底色或朱边框
    const drawFramePath = () => {
      ctx.beginPath();
      if (this.state.shape === 'oval') {
        ctx.ellipse(size / 2, size / 2, bw / 2, bh / 2, 0, 0, Math.PI * 2);
      } else {
        const r = size * 0.055;
        ctx.roundRect(bx, by, bw, bh, r);
      }
    };

    if (this.state.carve === 'yin') {
      drawFramePath();
      ctx.fillStyle = red;
      ctx.fill();
      ctx.fillStyle = '#FAF6EE';
    } else {
      drawFramePath();
      ctx.strokeStyle = red;
      ctx.lineWidth = Math.max(4, size * 0.045);
      ctx.stroke();
      ctx.fillStyle = red;
    }

    // 传统篆刻布白排字规则（右起竖排）
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontFamily = '"Noto Serif SC", "Songti SC", "STSong", "SimSun", serif';

    const drawChar = (ch, cx, cy, px) => {
      ctx.font = `700 ${Math.round(px)}px ${fontFamily}`;
      ctx.fillText(ch, cx, cy + px * 0.04);
    };

    if (chars.length === 1) {
      drawChar(chars[0], size / 2, size / 2, bw * 0.56);
    } else if (chars.length === 2) {
      if (this.state.shape === 'oval') {
        drawChar(chars[0], size / 2, size * 0.34, bw * 0.44);
        drawChar(chars[1], size / 2, size * 0.67, bw * 0.44);
      } else {
        // 经典方印两字：右一左一或竖排，此处用雅致竖排居中
        drawChar(chars[0], size / 2, size * 0.33, bw * 0.36);
        drawChar(chars[1], size / 2, size * 0.68, bw * 0.36);
      }
    } else if (chars.length === 3) {
      // 右列 2 字、左列 1 字居中（传统三字印法）
      const fs = bw * 0.32;
      drawChar(chars[0], size * 0.65, size * 0.34, fs);
      drawChar(chars[1], size * 0.65, size * 0.67, fs);
      drawChar(chars[2], size * 0.35, size * 0.51, fs * 1.08);
    } else {
      // 四字经典右起竖排：右上(0)、右下(1)、左上(2)、左下(3)
      const fs = bw * 0.32;
      drawChar(chars[0], size * 0.66, size * 0.34, fs);
      drawChar(chars[1], size * 0.66, size * 0.67, fs);
      drawChar(chars[2], size * 0.34, size * 0.34, fs);
      drawChar(chars[3], size * 0.34, size * 0.67, fs);
    }

    // 金石残边与微粒印泥斑驳纹理（使用 destination-out 擦除细小斑点，保持 PNG 背景完全透明）
    const speckleCount = Math.round((this.state.weather / 100) * (size * 1.4));
    ctx.globalCompositeOperation = 'destination-out';
    let seed = chars.join('').charCodeAt(0) * 137 + this.state.weather * 19;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < speckleCount; i++) {
      const sx = pad + rand() * (size - pad * 2);
      const sy = pad + rand() * (size - pad * 2);
      const sr = 0.8 + rand() * (size * 0.015);
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  stampAt(x, y) {
    if (!this.sheetEl) return;
    const off = document.createElement('canvas');
    this.renderSeal(off, 240);
    const dataUrl = off.toDataURL('image/png');

    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = `朱砂印章：${this.state.text}`;
    img.className = 'stamped-imprint';
    img.style.left = `${x}px`;
    img.style.top = `${y}px`;
    const tilt = ((Math.random() - 0.5) * 9).toFixed(1);
    img.style.setProperty('--ang', `${tilt}deg`);

    this.sheetEl.appendChild(img);
    this.stampCount += 1;
    if (this.stampCountEl) {
      this.stampCountEl.textContent = `已落印 ${this.stampCount} 枚`;
    }
  }

  exportPNG() {
    const out = document.createElement('canvas');
    this.renderSeal(out, 512);
    const link = document.createElement('a');
    link.download = `moyun-seal-${this.state.text || 'ink'}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    this.onToast?.(`已导出「${this.state.text}」512px 高清透明印章 PNG`);
  }

  bindEvents() {
    this.inputEl?.addEventListener('input', () => {
      this.state.text = this.inputEl.value.trim().slice(0, 4) || '墨';
      this.renderSeal(this.previewCanvas, 240);
    });

    document.querySelectorAll('[data-seal-word]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.text = btn.dataset.sealWord;
        if (this.inputEl) this.inputEl.value = this.state.text;
        this.renderSeal(this.previewCanvas, 240);
      });
    });

    document.querySelectorAll('[data-seal-carve]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.carve = btn.dataset.sealCarve;
        document.querySelectorAll('[data-seal-carve]').forEach((b) => b.classList.toggle('is-active', b === btn));
        this.renderSeal(this.previewCanvas, 240);
      });
    });

    document.querySelectorAll('[data-seal-shape]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.shape = btn.dataset.sealShape;
        document.querySelectorAll('[data-seal-shape]').forEach((b) => b.classList.toggle('is-active', b === btn));
        this.renderSeal(this.previewCanvas, 240);
      });
    });

    this.weatherRange?.addEventListener('input', () => {
      this.state.weather = Number(this.weatherRange.value);
      if (this.weatherOut) this.weatherOut.textContent = `${this.state.weather}%`;
      this.renderSeal(this.previewCanvas, 240);
    });

    this.sheetEl?.addEventListener('pointerdown', (e) => {
      const rect = this.sheetEl.getBoundingClientRect();
      this.stampAt(e.clientX - rect.left, e.clientY - rect.top);
      this.onToast?.(`朱砂落印 · 「${this.state.text}」`);
    });

    document.getElementById('seal-stamp-center')?.addEventListener('click', () => {
      if (!this.sheetEl) return;
      const rect = this.sheetEl.getBoundingClientRect();
      const x = rect.width * (0.28 + Math.random() * 0.42);
      const y = rect.height * (0.35 + Math.random() * 0.4);
      this.stampAt(x, y);
      this.onToast?.(`朱砂落印 · 「${this.state.text}」`);
    });

    document.getElementById('seal-clear-sheet')?.addEventListener('click', () => {
      this.sheetEl?.querySelectorAll('.stamped-imprint').forEach((n) => n.remove());
      this.stampCount = 0;
      if (this.stampCountEl) this.stampCountEl.textContent = '已落印 0 枚';
      this.onToast?.('已重展素笺');
    });

    document.getElementById('seal-export-png')?.addEventListener('click', () => {
      this.exportPNG();
    });
  }
}
