/**
 * 瑞象 · RÙI 国风电影音频合成引擎（纯 Web Audio API，默认静音，点击雅乐开启）
 * 支持：蓄力心跳鼓、大堂破晓鼓钹、水袖刷声+川剧清锣、水中清磬、长绫丝音、烟花升空与炸裂
 */
(function () {
  class RuiSoundEngine {
    constructor() {
      this.enabled = false;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return this.ctx;
      } catch (_) {
        return null;
      }
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) this.playChime(523.25);
      return this.enabled;
    }

    playLionDrum(power = 1) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125 + power * 45, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.34);
      gain.gain.setValueAtTime(Math.min(0.36, 0.16 + power * 0.18), t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);

      if (power > 0.6) {
        const len = Math.floor(ctx.sampleRate * 0.32);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.09));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const flt = ctx.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.value = 3200;
        flt.Q.value = 2.4;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.12 * power, t);
        ng.gain.exponentialRampToValueAtTime(0.0005, t + 0.32);
        src.connect(flt);
        flt.connect(ng);
        ng.connect(ctx.destination);
        src.start(t);
      }
    }

    playOperaGong() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      [392, 587.33, 932.33].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t + 0.48);
        gain.gain.setValueAtTime(0.08 / (i + 1), t);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.52);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.54);
      });
    }

    playFireworkBoom() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.42);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(860, t);
      flt.frequency.exponentialRampToValueAtTime(140, t + 0.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      src.connect(flt);
      flt.connect(g);
      g.connect(ctx.destination);
      src.start(t);
    }

    playChime(freq = 587.33) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      [1, 2.01].forEach((mult, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * mult, t);
        gain.gain.setValueAtTime(idx === 0 ? 0.085 : 0.025, t);
        gain.gain.exponentialRampToValueAtTime(0.0004, t + (idx === 0 ? 0.9 : 0.42));
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.95);
      });
    }
  }

  window.RuiSound = new RuiSoundEngine();
})();
