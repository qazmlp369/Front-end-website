/**
 * 墨韵 · MÒYÙN — 主交互与诗境编排
 * 涵盖：生宣素昼 / 松烟夜墨双境切换、首屏四色颜料切换、动态 11 骨竹骨折扇开合与三幅扇面切换、
 * 以及与水墨画布、四季长卷、数字篆刻、五声古琴的全局协同。
 */

import { InkWashCanvas } from './ink-canvas.js';
import { SeasonsScroll } from './seasons-scroll.js';
import { SealStudio } from './seal-studio.js';
import { GuqinStrings } from './guqin.js';

const FAN_ARTWORKS = {
  cloud: {
    name: '云山清远',
    wash: 'rgba(52, 91, 112, 0.24)',
    chars: ['', '云', '深', '不', '知', '处', '清', '风', '自', '来', ''],
  },
  bamboo: {
    name: '竹影清风',
    wash: 'rgba(75, 110, 98, 0.26)',
    chars: ['', '竹', '影', '扫', '阶', '尘', '不', '动', '清', '风', ''],
  },
  river: {
    name: '寒江独钓',
    wash: 'rgba(184, 59, 42, 0.16)',
    chars: ['', '孤', '舟', '蓑', '笠', '翁', '独', '钓', '寒', '江', ''],
  },
};

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('ink-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
}

// ---------------------------------------------------------------------------
// 1. 生宣素昼 / 松烟夜墨 双境切换
// ---------------------------------------------------------------------------
function initInkMode(inkCanvas, guqin) {
  const html = document.documentElement;
  const toggleBtn = document.getElementById('mode-toggle');
  const footerMode = document.getElementById('footer-mode');

  const saved = localStorage.getItem('moyun-mode') === 'night' ? 'night' : 'paper';

  const apply = (mode, announce = false) => {
    html.setAttribute('data-ink-mode', mode);
    localStorage.setItem('moyun-mode', mode);
    inkCanvas?.setMode(mode);
    guqin?.setMode(mode);

    const isNight = mode === 'night';
    if (toggleBtn) toggleBtn.textContent = isNight ? '夜 · 松烟墨' : '昼 · 生宣纸';
    if (footerMode) footerMode.textContent = isNight ? '松烟夜墨境' : '生宣素昼境';
    if (announce) showToast(isNight ? '已切换至 · 松烟夜墨境' : '已切换至 · 生宣素昼境');
  };

  apply(saved, false);
  toggleBtn?.addEventListener('click', () => {
    const next = html.getAttribute('data-ink-mode') === 'night' ? 'paper' : 'night';
    apply(next, true);
  });
}

// ---------------------------------------------------------------------------
// 2. 动态 11 骨竹骨折扇开合诗笺
// ---------------------------------------------------------------------------
function initFoldingFan() {
  const assembly = document.getElementById('fan-assembly');
  const range = document.getElementById('fan-open-range');
  const toggleBtn = document.getElementById('fan-toggle-btn');
  const artBtns = Array.from(document.querySelectorAll('[data-fan-art]'));
  if (!assembly) return;

  const RIB_COUNT = 11;
  const ribs = [];
  let openPct = 92; // 0 ~ 100
  let currentArt = 'cloud';

  // 动态构建 11 根竹骨扇面
  for (let i = 0; i < RIB_COUNT; i++) {
    const rib = document.createElement('div');
    rib.className = 'fan-rib';
    rib.style.zIndex = String(i + 1);
    rib.innerHTML = `
      <div class="fan-rib__paper">
        <div class="fan-rib__art">
          <span class="fan-rib__char"></span>
          <span class="fan-rib__wash"></span>
        </div>
      </div>
      <div class="fan-rib__stick"></div>
    `;
    assembly.appendChild(rib);
    ribs.push(rib);
  }

  const applyArt = (artKey) => {
    const data = FAN_ARTWORKS[artKey] || FAN_ARTWORKS.cloud;
    currentArt = artKey;
    ribs.forEach((rib, idx) => {
      const charEl = rib.querySelector('.fan-rib__char');
      const washEl = rib.querySelector('.fan-rib__wash');
      if (charEl) charEl.textContent = data.chars[idx] || '';
      if (washEl) {
        washEl.style.setProperty('--fan-wash', data.wash);
        const hill = 34 + Math.sin(idx * 0.72) * 20;
        washEl.style.height = `${hill}%`;
      }
    });
    artBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.fanArt === artKey));
  };

  const applyOpen = (pct) => {
    openPct = Math.max(0, Math.min(100, pct));
    if (range) range.value = String(Math.round(openPct));

    const maxHalfAngle = 68; // 满展总张角 136°
    const span = (openPct / 100) * maxHalfAngle;
    const mid = (RIB_COUNT - 1) / 2;

    ribs.forEach((rib, idx) => {
      const angle = ((idx - mid) / mid) * span;
      rib.style.transform = `rotate(${angle.toFixed(1)}deg)`;
      const artEl = rib.querySelector('.fan-rib__art');
      if (artEl) {
        artEl.style.opacity = openPct > 35 ? String(Math.min(1, (openPct - 30) / 50)) : '0';
      }
    });

    if (toggleBtn) {
      toggleBtn.textContent = openPct > 45 ? '合扇收拢' : '徐徐展扇';
    }
  };

  range?.addEventListener('input', () => applyOpen(Number(range.value)));

  toggleBtn?.addEventListener('click', () => {
    applyOpen(openPct > 45 ? 0 : 96);
  });

  artBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetKey = btn.dataset.fanArt;
      if (targetKey === currentArt) return;
      // 丝滑先微合半扇再重新舒展换画
      applyOpen(18);
      setTimeout(() => {
        applyArt(targetKey);
        applyOpen(96);
        showToast(`折扇换境 · 「${FAN_ARTWORKS[targetKey].name}」`);
      }, 360);
    });
  });

  applyArt(currentArt);
  applyOpen(openPct);
}

// ---------------------------------------------------------------------------
// 3. 顶部导航随滚动激活
// ---------------------------------------------------------------------------
function initNavSync() {
  const links = Array.from(document.querySelectorAll('.nav-item'));
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  const sync = () => {
    const marker = window.scrollY + window.innerHeight * 0.34;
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
// 启动入口
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const inkEl = document.getElementById('hero-ink-canvas');
  const inkCanvas = inkEl ? new InkWashCanvas(inkEl) : null;
  const guqin = new GuqinStrings();

  initInkMode(inkCanvas, guqin);
  new SeasonsScroll();
  new SealStudio({ onToast: showToast });
  initFoldingFan();
  initNavSync();

  // 首屏四色国画颜料切换 + 拭纸留白
  const pigmentBtns = Array.from(document.querySelectorAll('[data-pigment]'));
  pigmentBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      pigmentBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      inkCanvas?.setPigment(btn.dataset.pigment);
      showToast(`已研新墨 · ${btn.textContent.trim()}`);
    });
  });

  document.getElementById('ink-clear-btn')?.addEventListener('click', () => {
    inkCanvas?.clearAndSeed(true);
    showToast('宣纸已拭净，请随心落笔');
  });
});
