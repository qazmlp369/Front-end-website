/**
 * PIXEL ATELIER · 像素工坊 — 口袋 8-bit 节奏音序器 (8步 × 5五声音阶)
 * 采用 C 大调五声音阶 (C5, A4, G4, E4, C4)，任意点亮组合都能听出治愈电子韵律。
 */

import { sfx } from './sfx.js';

const ROWS = 5;
const STEPS = 8;
const NOTE_LABELS = ['C5 高音', 'A4 清亮', 'G4 柔和', 'E4 中音', 'C4 低音'];

const MELODIES = {
  breeze: [
    [1, 0, 0, 0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0, 0, 1, 0],
    [0, 1, 0, 0, 0, 1, 0, 1],
    [0, 0, 0, 1, 0, 0, 0, 0],
    [1, 0, 0, 0, 1, 0, 1, 0],
  ],
  train: [
    [0, 0, 1, 0, 0, 1, 0, 0],
    [1, 0, 0, 1, 0, 0, 1, 0],
    [0, 1, 0, 0, 1, 0, 0, 1],
    [0, 0, 1, 0, 0, 0, 1, 0],
    [1, 0, 1, 0, 1, 0, 0, 1],
  ],
};

export class PocketSequencer {
  constructor({ onToast } = {}) {
    this.onToast = onToast;
    this.gridEl = document.getElementById('seq-grid');
    this.playBtn = document.getElementById('seq-play');
    this.bpmInput = document.getElementById('seq-bpm');
    this.bpmOut = document.getElementById('seq-bpm-val');

    this.matrix = MELODIES.breeze.map((r) => [...r]);
    this.isPlaying = false;
    this.currentStep = -1;
    this.bpm = 116;
    this.timerId = null;

    this.pads = [];
    this.stepHeaders = [];

    this.buildGrid();
    this.bindControls();
    this.syncUI();
  }

  buildGrid() {
    if (!this.gridEl) return;
    this.gridEl.innerHTML = '';
    this.pads = [];
    this.stepHeaders = [];

    // 顶部表头行
    const corner = document.createElement('div');
    corner.className = 'seq-step-header';
    corner.textContent = 'SCALE';
    this.gridEl.appendChild(corner);

    for (let s = 0; s < STEPS; s++) {
      const th = document.createElement('div');
      th.className = 'seq-step-header';
      th.textContent = `0${s + 1}`;
      this.gridEl.appendChild(th);
      this.stepHeaders.push(th);
    }

    // 5 行音阶格子
    for (let r = 0; r < ROWS; r++) {
      const label = document.createElement('div');
      label.className = 'seq-note-label';
      label.textContent = NOTE_LABELS[r];
      this.gridEl.appendChild(label);

      const rowPads = [];
      for (let s = 0; s < STEPS; s++) {
        const pad = document.createElement('button');
        pad.type = 'button';
        pad.className = 'seq-pad';
        pad.dataset.row = String(r);
        pad.dataset.step = String(s);
        pad.setAttribute('aria-label', `${NOTE_LABELS[r]} 第 ${s + 1} 拍`);

        pad.addEventListener('click', () => {
          const next = this.matrix[r][s] ? 0 : 1;
          this.matrix[r][s] = next;
          pad.classList.toggle('is-on', Boolean(next));
          pad.setAttribute('aria-pressed', String(Boolean(next)));
          if (next) sfx.playNoteRow(r);
        });

        this.gridEl.appendChild(pad);
        rowPads.push(pad);
      }
      this.pads.push(rowPads);
    }
  }

  syncUI() {
    for (let r = 0; r < ROWS; r++) {
      for (let s = 0; s < STEPS; s++) {
        const on = Boolean(this.matrix[r][s]);
        const pad = this.pads[r][s];
        pad.classList.toggle('is-on', on);
        pad.setAttribute('aria-pressed', String(on));
      }
    }
  }

  stepTick() {
    this.currentStep = (this.currentStep + 1) % STEPS;

    this.stepHeaders.forEach((h, idx) => {
      h.classList.toggle('is-current', idx === this.currentStep);
    });

    for (let r = 0; r < ROWS; r++) {
      for (let s = 0; s < STEPS; s++) {
        const isNow = s === this.currentStep;
        this.pads[r][s].classList.toggle('is-playing', isNow);
        if (isNow && this.matrix[r][s]) {
          sfx.playNoteRow(r);
        }
      }
    }
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.currentStep = -1;
    if (this.playBtn) {
      this.playBtn.textContent = '■ STOP 停止';
      this.playBtn.classList.add('is-active');
    }
    this.stepTick();
    this.restartInterval();
  }

  stop() {
    this.isPlaying = false;
    clearInterval(this.timerId);
    this.timerId = null;
    this.currentStep = -1;
    if (this.playBtn) {
      this.playBtn.textContent = '▶ PLAY 演奏';
      this.playBtn.classList.remove('is-active');
    }
    this.stepHeaders.forEach((h) => h.classList.remove('is-current'));
    this.pads.forEach((row) => row.forEach((p) => p.classList.remove('is-playing')));
  }

  restartInterval() {
    clearInterval(this.timerId);
    if (!this.isPlaying) return;
    const msPerEighth = Math.round((60 / this.bpm / 2) * 1000);
    this.timerId = setInterval(() => this.stepTick(), msPerEighth);
  }

  bindControls() {
    this.playBtn?.addEventListener('click', () => {
      if (this.isPlaying) this.stop();
      else this.start();
    });

    this.bpmInput?.addEventListener('input', () => {
      this.bpm = Number(this.bpmInput.value);
      if (this.bpmOut) this.bpmOut.textContent = `${this.bpm} BPM`;
      this.restartInterval();
    });

    document.querySelectorAll('[data-seq-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.seqPreset;
        if (!MELODIES[key]) return;
        this.matrix = MELODIES[key].map((r) => [...r]);
        this.syncUI();
        sfx.playSwitch();
        this.onToast?.(`已载入预编旋律 · ${btn.textContent.trim()}`);
      });
    });

    document.getElementById('seq-random')?.addEventListener('click', () => {
      for (let r = 0; r < ROWS; r++) {
        for (let s = 0; s < STEPS; s++) {
          this.matrix[r][s] = Math.random() < (r === 4 ? 0.36 : 0.25) ? 1 : 0;
        }
      }
      this.syncUI();
      sfx.playMystery();
      this.onToast?.('已随机生成一段五声音阶像素旋律！');
    });

    document.getElementById('seq-clear')?.addEventListener('click', () => {
      for (let r = 0; r < ROWS; r++) this.matrix[r].fill(0);
      this.syncUI();
      sfx.playClick();
    });
  }
}
