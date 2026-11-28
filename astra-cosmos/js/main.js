/**
 * 星穹 · ASTRA — 主编排模块
 * 涵盖：双星图主题切换（深空观星台 / 古典星象图）、深空星语电台 + Web Audio 宇宙泛音和弦、
 * 顶部导航高亮同步，以及四大天文引擎的协同。
 */

import { ConstellationStarfield } from './starfield.js';
import { CelestialOrrery } from './orrery.js';
import { LunarPhaseDial } from './lunar.js';
import { GravitySandbox } from './gravity.js';

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('astro-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2300);
}

/** 柔和空灵的深空大七和弦泛音（零音频素材依赖） */
let audioCtx = null;
function playCosmicChord() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const notes = [261.63, 329.63, 392.0, 493.88, 587.33]; // Cmaj9
    notes.forEach((freq, idx) => {
      const now = audioCtx.currentTime + idx * 0.08;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.065, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    });
  } catch {
    // 静默忽略音频策略受限
  }
}

// ---------------------------------------------------------------------------
// 1. 双高定星图主题切换（深空观星台 / 古典星象图）
// ---------------------------------------------------------------------------
function initCosmosTheme(starfield) {
  const html = document.documentElement;
  const btn = document.getElementById('cosmos-theme-btn');
  const footerLabel = document.getElementById('footer-theme');
  const saved = localStorage.getItem('astra-cosmos-theme') === 'atlas' ? 'atlas' : 'observatory';

  const apply = (mode, announce = false) => {
    html.setAttribute('data-cosmos', mode);
    localStorage.setItem('astra-cosmos-theme', mode);
    starfield?.setTheme(mode);

    const isAtlas = mode === 'atlas';
    if (btn) btn.textContent = isAtlas ? '古典星象图' : '深空观星台';
    if (footerLabel) {
      footerLabel.textContent = isAtlas ? 'CHART // ROYAL CELESTIAL ATLAS' : 'CHART // DEEP OBSERVATORY';
    }
    if (announce) {
      showToast(isAtlas ? '已切换 · 古典皇家星象图配色' : '已切换 · 深空观星台配色');
    }
  };

  apply(saved, false);
  btn?.addEventListener('click', () => {
    const next = html.getAttribute('data-cosmos') === 'atlas' ? 'observatory' : 'atlas';
    apply(next, true);
  });
}

// ---------------------------------------------------------------------------
// 2. 深空星语电台（本地持久化日志 + 空灵泛音）
// ---------------------------------------------------------------------------
function initCosmicSignal() {
  const form = document.getElementById('signal-form');
  const input = document.getElementById('signal-input');
  const logEl = document.getElementById('signal-log');

  const STORAGE_KEY = 'astra-signals-v1';
  let entries = [
    { freq: '1420.4 MHz · H-LINE', time: 'EPOCH 01', text: '我们皆由古老恒星的尘埃所铸，终将再次仰望同一片苍穹。' },
    { freq: '1665.4 MHz · OH-BAND', time: 'EPOCH 02', text: '愿每一颗孤独流浪的彗星，都能在引力场中找到温柔的轨道。' },
  ];

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length > 0) entries = saved;
  } catch {
    // 忽略解析异常
  }

  const renderLog = () => {
    if (!logEl) return;
    logEl.innerHTML = '';
    entries.slice(0, 4).forEach((item) => {
      const card = document.createElement('article');
      card.className = 'signal-entry';

      const meta = document.createElement('div');
      meta.className = 'signal-entry__meta';
      const fSpan = document.createElement('span');
      fSpan.textContent = item.freq;
      const tSpan = document.createElement('span');
      tSpan.textContent = item.time;
      meta.append(fSpan, tSpan);

      const p = document.createElement('p');
      p.className = 'signal-entry__text';
      p.textContent = item.text;

      card.append(meta, p);
      logEl.appendChild(card);
    });
  };
  renderLog();

  document.querySelectorAll('[data-signal-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (input) {
        input.value = btn.dataset.signalPreset;
        input.focus();
      }
    });
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = (input?.value || '').trim();
    if (!text) {
      showToast('请先写下一句寄往深空的星语');
      input?.focus();
      return;
    }

    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} UTC+8`;
    const mhz = (1420 + Math.random() * 240).toFixed(1);

    entries = [{ freq: `${mhz} MHz · DEEP SPACE`, time: ts, text }, ...entries].slice(0, 8);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // 忽略配额异常
    }

    renderLog();
    if (input) input.value = '';
    playCosmicChord();
    showToast(`星语信号已以 ${mhz} MHz 发射至深空`);
  });
}

// ---------------------------------------------------------------------------
// 3. 顶部导航滚动同步
// ---------------------------------------------------------------------------
function initNavSync() {
  const links = Array.from(document.querySelectorAll('.nav-link'));
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  const sync = () => {
    const marker = window.scrollY + window.innerHeight * 0.32;
    let active = '#top';
    for (const sec of sections) {
      if (sec.offsetTop <= marker) active = `#${sec.id}`;
    }
    links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === active));
  };
  window.addEventListener('scroll', sync, { passive: true });
  sync();
}

// ---------------------------------------------------------------------------
// 启动总入口
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const elRa = document.getElementById('ast-ra');
  const elDec = document.getElementById('ast-dec');
  const elNodes = document.getElementById('ast-nodes');

  const starEl = document.getElementById('hero-star-canvas');
  const starfield = starEl
    ? new ConstellationStarfield(starEl, {
        onUpdate: ({ ra, dec, nodes }) => {
          if (elRa) elRa.textContent = ra;
          if (elDec) elDec.textContent = dec;
          if (elNodes) elNodes.textContent = `${String(nodes).padStart(2, '0')} 颗`;
        },
      })
    : null;

  document.getElementById('btn-meteor')?.addEventListener('click', () => {
    starfield?.triggerMeteorShower(7);
    playCosmicChord();
    showToast('已唤起天琴座流星雨');
  });

  document.getElementById('btn-clear-stars')?.addEventListener('click', () => {
    starfield?.clearConstellation();
    showToast('已重置自定义星座连线');
  });

  initCosmosTheme(starfield);
  new CelestialOrrery();
  new LunarPhaseDial({ onToast: showToast });
  new GravitySandbox();
  initCosmicSignal();
  initNavSync();
});
