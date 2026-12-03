/**
 * PIXEL ATELIER · 像素工坊 — 16×16 交互像素画板与精灵生成器
 * 功能：点击/拖曳绘制、橡皮擦、吸管、左右镜像对称、撤销栈、4 套精致像素预设、
 * 实时缩略图预览、一键派往首屏天台作为跟随宠物、以及 512×512 高清无锯齿 PNG 导出。
 */

import { sfx } from './sfx.js';
import { t } from './i18n.js';

const SIZE = 16;

const PALETTE = [
  '#2B211E', // 深可可黑
  '#FFFDF7', // 奶油白
  '#E06A3B', // 暖陶橘
  '#F4B859', // 暖阳黄
  '#4E8C5C', // 苔藓绿
  '#4A89B8', // 晴空蓝
  '#FF6B9D', // 樱花粉
  '#9B7EDE', // 星云紫
  '#5CE1E6', // 薄荷青
  '#D94E4E', // 复古红
  '#C99A6B', // 温暖浅棕
  '#8C7A6E', // 暖石灰
];

const CHAR_COLOR_MAP = {
  '.': null,
  K: '#2B211E',
  W: '#FFFDF7',
  O: '#E06A3B',
  Y: '#F4B859',
  G: '#4E8C5C',
  B: '#4A89B8',
  P: '#FF6B9D',
  V: '#9B7EDE',
  C: '#5CE1E6',
  R: '#D94E4E',
  T: '#C99A6B',
  S: '#8C7A6E',
};

const PRESETS = {
  cat: [
    '................',
    '...KK......KK...',
    '..KOKK....KKOK..',
    '..KOOKKKKKKOOK..',
    '..KOOOOOOOOOOK..',
    '..KOOKOOOOOKOK..',
    '..KOOOOOOOOOOK..',
    '..KOOKWOOOKWOK..',
    '..KOOOKOOOKOOOK.',
    '..KOOOOOPOOOOK..',
    '...KOOOWWOOOK...',
    '...KOWWWWWOK....',
    '....KOOOOOK.....',
    '....KO...OK.....',
    '....KK...KK.....',
    '................',
  ],
  coffee: [
    '......W...W.....',
    '.....W...W......',
    '......W...W.....',
    '................',
    '...KKKKKKKKKK...',
    '..KWWWWWWWWWWK..',
    '..KTTTTTTTTTTKK.',
    '..KOOOOOOOOOOKOK',
    '..KOOOWWOOOOOKOK',
    '..KOOOWWOOOOOKOK',
    '..KOOOOOOOOOOKK.',
    '...KOOOOOOOOOK..',
    '....KKKKKKKKK...',
    '..KKKKKKKKKKKK..',
    '...KKKKKKKKKK...',
    '................',
  ],
  rocket: [
    '.......KK.......',
    '......KRRK......',
    '.....KRRRRK.....',
    '.....KWWWWK.....',
    '....KWWBBWWK....',
    '....KWBCBBWK....',
    '....KWWBBWWK....',
    '....KWWWWWWK....',
    '...KRKWWWWKRK...',
    '..KRRKWWWWKRRK..',
    '..KRRKKKKKKRRK..',
    '..KK..KYYK..KK..',
    '......KOYK......',
    '.....KOOYOK.....',
    '......K..K......',
    '................',
  ],
  heart: [
    '................',
    '...KKKK..KKKK...',
    '..KRRRRKKRRRRK..',
    '.KRRWWWRRRRRRRK.',
    '.KRRWWRRRRRRRRK.',
    '.KRRRRRRRRRRRRK.',
    '.KRRRRRRRRRRRRK.',
    '..KRRRRRRRRRRK..',
    '...KRRRRRRRRK...',
    '....KRRRRRRK....',
    '.....KRRRRK.....',
    '......KRRK......',
    '.......KK.......',
    '................',
    '................',
    '................',
  ],
};

function parsePreset(rows) {
  const arr = new Array(SIZE * SIZE).fill(null);
  for (let r = 0; r < SIZE; r++) {
    const line = rows[r] || '';
    for (let c = 0; c < SIZE; c++) {
      const ch = line[c] || '.';
      arr[r * SIZE + c] = CHAR_COLOR_MAP[ch] ?? null;
    }
  }
  return arr;
}

export class PixelEditor {
  constructor({ onSendToDiorama, onToast } = {}) {
    this.onSendToDiorama = onSendToDiorama;
    this.onToast = onToast;

    this.gridEl = document.getElementById('pixel-grid');
    this.paletteEl = document.getElementById('palette-grid');
    this.previewCanvas = document.getElementById('pixel-preview-canvas');
    this.previewCtx = this.previewCanvas?.getContext('2d');

    if (this.previewCanvas && this.previewCtx) {
      this.previewCanvas.width = SIZE;
      this.previewCanvas.height = SIZE;
      this.previewCtx.imageSmoothingEnabled = false;
    }

    this.pixels = parsePreset(PRESETS.cat);
    this.history = [];
    this.currentColor = PALETTE[2]; // 暖陶橘
    this.tool = 'draw'; // draw | erase | pick
    this.mirror = false;
    this.isPointerDown = false;
    this.strokeChanged = false;
    this.cells = [];

    this.buildGrid();
    this.buildPalette();
    this.bindControls();
    this.renderAll();
  }

  buildGrid() {
    if (!this.gridEl) return;
    this.gridEl.innerHTML = '';
    this.cells = [];

    for (let i = 0; i < SIZE * SIZE; i++) {
      const cell = document.createElement('div');
      cell.className = 'pixel-cell';
      cell.dataset.index = String(i);
      this.gridEl.appendChild(cell);
      this.cells.push(cell);
    }

    this.gridEl.addEventListener('pointerdown', (e) => {
      const cell = e.target.closest('.pixel-cell');
      if (!cell) return;
      e.preventDefault();
      this.isPointerDown = true;
      this.strokeChanged = false;
      this.pushHistory();
      this.applyAtIndex(Number(cell.dataset.index));
    });

    this.gridEl.addEventListener('pointermove', (e) => {
      if (!this.isPointerDown) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const cell = el?.closest?.('.pixel-cell');
      if (!cell || !this.gridEl.contains(cell)) return;
      this.applyAtIndex(Number(cell.dataset.index));
    });

    const endStroke = () => {
      this.isPointerDown = false;
    };
    window.addEventListener('pointerup', endStroke);
    window.addEventListener('pointercancel', endStroke);
  }

  buildPalette() {
    if (!this.paletteEl) return;
    this.paletteEl.innerHTML = '';
    PALETTE.forEach((hex, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-chip';
      btn.style.backgroundColor = hex;
      btn.dataset.color = hex;
      btn.dataset.colorIndex = String(idx);
      const label = `${t(`editor.color.${idx}`)} (${hex})`;
      btn.title = label;
      btn.setAttribute('aria-label', label);
      if (hex === this.currentColor) btn.classList.add('is-selected');
      btn.addEventListener('click', () => {
        this.selectColor(hex);
        this.setTool('draw');
        sfx.playClick();
      });
      this.paletteEl.appendChild(btn);
    });
  }

  refreshLanguage() {
    this.paletteEl?.querySelectorAll('.color-chip').forEach((chip) => {
      const idx = chip.dataset.colorIndex;
      const hex = chip.dataset.color;
      const label = `${t(`editor.color.${idx}`)} (${hex})`;
      chip.title = label;
      chip.setAttribute('aria-label', label);
    });
  }

  selectColor(hex) {
    this.currentColor = hex;
    this.paletteEl?.querySelectorAll('.color-chip').forEach((chip) => {
      chip.classList.toggle('is-selected', chip.dataset.color === hex);
    });
  }

  setTool(tool) {
    this.tool = tool;
    document.querySelectorAll('[data-editor-tool]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.editorTool === tool);
    });
  }

  pushHistory() {
    this.history.push([...this.pixels]);
    if (this.history.length > 24) this.history.shift();
  }

  applyAtIndex(idx) {
    if (idx < 0 || idx >= SIZE * SIZE) return;

    if (this.tool === 'pick') {
      const picked = this.pixels[idx];
      if (picked) {
        this.selectColor(picked);
        this.setTool('draw');
        this.onToast?.(t('editor.toast.pick', { hex: picked }));
        sfx.playClick();
      }
      return;
    }

    const nextColor = this.tool === 'erase' ? null : this.currentColor;
    const row = Math.floor(idx / SIZE);
    const col = idx % SIZE;
    const targets = [idx];
    if (this.mirror) {
      const mirrorIdx = row * SIZE + (SIZE - 1 - col);
      if (mirrorIdx !== idx) targets.push(mirrorIdx);
    }

    let changed = false;
    for (const t of targets) {
      if (this.pixels[t] !== nextColor) {
        this.pixels[t] = nextColor;
        this.cells[t].style.backgroundColor = nextColor || 'transparent';
        changed = true;
      }
    }

    if (changed) {
      this.strokeChanged = true;
      this.renderPreview();
      sfx.playDraw(col);
    }
  }

  renderAll() {
    for (let i = 0; i < this.pixels.length; i++) {
      this.cells[i].style.backgroundColor = this.pixels[i] || 'transparent';
    }
    this.renderPreview();
  }

  renderPreview() {
    if (!this.previewCtx) return;
    this.previewCtx.clearRect(0, 0, SIZE, SIZE);
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const color = this.pixels[r * SIZE + c];
        if (color) {
          this.previewCtx.fillStyle = color;
          this.previewCtx.fillRect(c, r, 1, 1);
        }
      }
    }
  }

  loadPreset(name) {
    if (!PRESETS[name]) return;
    this.pushHistory();
    this.pixels = parsePreset(PRESETS[name]);
    this.renderAll();
    sfx.playSwitch();
  }

  exportPNG() {
    const out = document.createElement('canvas');
    const scale = 32;
    out.width = SIZE * scale;
    out.height = SIZE * scale;
    const ctx = out.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const color = this.pixels[r * SIZE + c];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(c * scale, r * scale, scale, scale);
        }
      }
    }
    const link = document.createElement('a');
    link.download = `pixel-atelier-${Date.now().toString().slice(-4)}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    sfx.playMail();
    this.onToast?.(t('editor.toast.export'));
  }

  bindControls() {
    document.querySelectorAll('[data-editor-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setTool(btn.dataset.editorTool);
        sfx.playClick();
      });
    });

    const mirrorBtn = document.getElementById('editor-mirror');
    mirrorBtn?.addEventListener('click', () => {
      this.mirror = !this.mirror;
      mirrorBtn.classList.toggle('is-active', this.mirror);
      sfx.playClick();
      this.onToast?.(t(this.mirror ? 'editor.toast.mirrorOn' : 'editor.toast.mirrorOff'));
    });

    document.getElementById('editor-undo')?.addEventListener('click', () => {
      if (this.history.length === 0) return;
      this.pixels = this.history.pop();
      this.renderAll();
      sfx.playClick();
    });

    document.getElementById('editor-clear')?.addEventListener('click', () => {
      this.pushHistory();
      this.pixels.fill(null);
      this.renderAll();
      sfx.playClick();
      this.onToast?.(t('editor.toast.clear'));
    });

    document.querySelectorAll('[data-pixel-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.pixelPreset;
        this.loadPreset(key);
        this.onToast?.(t('editor.toast.preset', { name: t(`editor.preset.${key}`) }));
      });
    });

    document.getElementById('editor-send-pet')?.addEventListener('click', () => {
      this.onSendToDiorama?.([...this.pixels]);
      sfx.playMystery();
      this.onToast?.(t('editor.toast.sent'));
      document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('editor-export-png')?.addEventListener('click', () => {
      this.exportPNG();
    });
  }
}
