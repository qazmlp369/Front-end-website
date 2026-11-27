/**
 * PIXEL ATELIER · 像素工坊 — 零依赖 Web Audio 8-bit 芯片音效与乐器引擎
 * 使用纯方波/三角波包络实时合成柔和清脆的复古音效，无需任何音频素材文件。
 */

const PENTATONIC_HZ = [523.25, 440.0, 392.0, 329.63, 261.63]; // C5, A4, G4, E4, C4

class ChiptuneAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.enabled) {
      this.playClick();
    }
  }

  tone({ freq = 440, endFreq = null, duration = 0.08, type = 'square', volume = 0.06, delay = 0 } = {}) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone({ freq: 520, endFreq: 660, duration: 0.045, type: 'square', volume: 0.035 });
  }

  playJump() {
    this.tone({ freq: 240, endFreq: 620, duration: 0.13, type: 'square', volume: 0.045 });
  }

  playStar() {
    this.tone({ freq: 659.25, duration: 0.07, type: 'triangle', volume: 0.07, delay: 0 });
    this.tone({ freq: 987.77, duration: 0.12, type: 'triangle', volume: 0.07, delay: 0.06 });
  }

  playMystery() {
    this.tone({ freq: 523.25, duration: 0.06, type: 'square', volume: 0.045, delay: 0 });
    this.tone({ freq: 659.25, duration: 0.06, type: 'square', volume: 0.045, delay: 0.06 });
    this.tone({ freq: 783.99, duration: 0.11, type: 'square', volume: 0.05, delay: 0.12 });
  }

  playDraw(index = 0) {
    const f = PENTATONIC_HZ[index % PENTATONIC_HZ.length] * 1.25;
    this.tone({ freq: f, duration: 0.035, type: 'triangle', volume: 0.04 });
  }

  playSwitch() {
    this.tone({ freq: 330, duration: 0.05, type: 'square', volume: 0.04, delay: 0 });
    this.tone({ freq: 493.88, duration: 0.07, type: 'square', volume: 0.045, delay: 0.05 });
  }

  playNoteRow(rowIndex) {
    const freq = PENTATONIC_HZ[rowIndex] || 440;
    const type = rowIndex === 4 ? 'triangle' : 'square';
    const volume = rowIndex === 4 ? 0.08 : 0.042;
    this.tone({ freq, duration: 0.16, type, volume });
  }

  playMail() {
    this.tone({ freq: 440, duration: 0.07, type: 'triangle', volume: 0.06, delay: 0 });
    this.tone({ freq: 554.37, duration: 0.07, type: 'triangle', volume: 0.06, delay: 0.07 });
    this.tone({ freq: 659.25, duration: 0.14, type: 'triangle', volume: 0.065, delay: 0.14 });
  }
}

export const sfx = new ChiptuneAudio();
