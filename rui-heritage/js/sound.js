/**
 * 瑞象 · RÙI 国风雅乐合成引擎（纯 Web Audio API，零音频文件依赖，默认静音）
 * 支持：醒狮大鼓锣钹、水面清磬、敦煌五声古筝拨弦、戏曲变脸清锣、天灯祈愿古磬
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
      if (this.enabled) {
        this.playChime(523.25); // 宫音轻响示意开启
      }
      return this.enabled;
    }

    /** 醒狮威武堂鼓 + 小钹声 */
    playLionDrum(accent = false) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      // 低沉大堂鼓
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(accent ? 155 : 132, t);
      osc.frequency.exponentialRampToValueAtTime(46, t + 0.24);
      gain.gain.setValueAtTime(accent ? 0.28 : 0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);

      // 点睛重音配一声脆亮铜钹
      if (accent) {
        const bufferSize = ctx.sampleRate * 0.28;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 3400;
        filter.Q.value = 2.6;

        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.11, t);
        ng.gain.exponentialRampToValueAtTime(0.0005, t + 0.28);

        noise.connect(filter);
        filter.connect(ng);
        ng.connect(ctx.destination);
        noise.start(t);
      }
    }

    /** 戏曲变脸清锣（金属泛音滑落） */
    playOperaGong() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      [392, 587, 932].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.86, t + 0.45);
        gain.gain.setValueAtTime(0.075 / (i + 1), t);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.52);
      });
    }

    /** 东方五声玉磬 / 编钟清音 */
    playChime(freq = 587.33) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      [1, 2.01].forEach((mult, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * mult, t);
        gain.gain.setValueAtTime(idx === 0 ? 0.09 : 0.028, t);
        gain.gain.exponentialRampToValueAtTime(0.0004, t + (idx === 0 ? 0.95 : 0.45));
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 1.0);
      });
    }
  }

  window.RuiSound = new RuiSoundEngine();
})();
