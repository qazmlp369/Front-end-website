/**
 * PIXEL ATELIER · 像素工坊 — 主控制编排
 * 协调：三卡带全局配色切换、8-bit 音效开关、星尘计数、首屏天台、
 * 16×16 画板精灵联动、现代像素艺术画廊 + JRPG 打字机展签弹窗、音乐盒与像素留言墙。
 */

import { sfx } from './sfx.js';
import { PixelDiorama } from './diorama.js';
import { PixelEditor } from './pixel-editor.js';
import { PocketSequencer } from './sequencer.js';

const ARTWORKS = [
  {
    id: 'study',
    code: 'ART 01 / 浮空书房',
    title: '暖灯与落日云海书桌',
    tag: 'HI-BIT · COZY',
    image: './assets/images/pixel-study.jpg',
    speaker: '策展小精灵 · PIXEL CURATOR',
    story:
      '夕阳把窗外的积云染成琥珀色，复古米白显像管屏幕微微发光，桌角的热咖啡正冒着三格像素高的蒸汽。这里是我们构思一切数字玩具的起点——温暖、安静，而且永远留有一盏不灭的台灯。',
    likes: 42,
  },
  {
    id: 'greenhouse',
    code: 'ART 02 / 植物温室',
    title: '玻璃穹顶下的慢时光',
    tag: 'NATURE · LIGHT',
    image: './assets/images/pixel-greenhouse.jpg',
    speaker: '温室园丁 · BOTANIST',
    story:
      '晨光斜穿过铁艺玻璃窗格，陶土花盆与蕨类叶片被细密的像素颗粒一一勾勒，藤椅上还蜷着一只午睡小猫。好的交互设计就像照料温室：克制修剪多余枝节，让阳光与呼吸感自然洒进每一个角落。',
    likes: 58,
  },
  {
    id: 'station',
    code: 'ART 03 / 银河月台',
    title: '驶向暮色云海的列车',
    tag: 'DREAM · JOURNEY',
    image: './assets/images/pixel-station.jpg',
    speaker: '月台列车长 · CONDUCTOR',
    story:
      '当木质月台浮在淡紫暮云之上，青色复古电车亮起温暖车窗灯火。下一站通往哪里？也许是你的第一款真实产品，也许是一场刚萌芽的创意实验——列车随时为你停靠。',
    likes: 64,
  },
];

const DEFAULT_NOTES = [
  { author: '工坊主理人', time: 'DAY 01', text: '欢迎来到像素工坊！试试顶开首屏的问号箱，或者在画板画一只小精灵派到天台上。' },
  { author: '橘猫 02', time: 'DAY 02', text: '五声音阶音乐盒怎么点都好听，把卡带切换到「午夜街机」配着听更有感觉！' },
  { author: '星海旅人', time: 'DAY 03', text: '把刚画好的复古咖啡杯导出成高清 PNG 当头像啦，锯齿边缘干净利落！' },
  { author: '掌机玩家', time: 'DAY 04', text: '居然还内置了经典 DMG 青绿卡带配色，一秒回到童年掌机时光。' },
];

// ---------------------------------------------------------------------------
// 轻提示 Toast
// ---------------------------------------------------------------------------
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('px-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2300);
}

// 飘浮爱心粒子
function spawnHeartParticle(x, y) {
  const el = document.createElement('span');
  el.className = 'float-heart';
  el.textContent = '♥ +1';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 750);
}

// ---------------------------------------------------------------------------
// 三卡带主题切换 + 音效开关
// ---------------------------------------------------------------------------
function initCartridgeAndAudio(diorama) {
  const html = document.documentElement;
  const buttons = Array.from(document.querySelectorAll('[data-set-cartridge]'));
  const footerLabel = document.getElementById('footer-cartridge');

  const LABELS = {
    sunny: 'CARTRIDGE 01 · SUNNY COZY',
    midnight: 'CARTRIDGE 02 · MIDNIGHT ARCADE',
    dmg: 'CARTRIDGE 03 · POCKET DMG',
  };

  const saved = localStorage.getItem('pixel-atelier-cartridge');
  const initial = LABELS[saved] ? saved : 'sunny';

  const applyCartridge = (name, announce = false) => {
    html.setAttribute('data-cartridge', name);
    localStorage.setItem('pixel-atelier-cartridge', name);
    diorama?.setCartridge(name);

    buttons.forEach((btn) => {
      const active = btn.dataset.setCartridge === name;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (footerLabel) footerLabel.textContent = LABELS[name];
    if (announce) {
      sfx.playSwitch();
      showToast(`已插入卡带 · ${LABELS[name]}`);
    }
  };

  applyCartridge(initial, false);
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => applyCartridge(btn.dataset.setCartridge, true));
  });

  // 8-bit 音效总开关
  const sfxBtn = document.getElementById('sfx-toggle');
  const updateSfxUI = () => {
    if (!sfxBtn) return;
    sfxBtn.classList.toggle('is-on', sfx.enabled);
    sfxBtn.textContent = sfx.enabled ? '♪ SFX ON' : '× SFX OFF';
  };
  updateSfxUI();
  sfxBtn?.addEventListener('click', () => {
    sfx.setEnabled(!sfx.enabled);
    updateSfxUI();
    showToast(sfx.enabled ? '8-bit 复古音效已开启' : '已切换为静音模式');
  });
}

// ---------------------------------------------------------------------------
// 精细像素画廊 + JRPG 打字机弹窗
// ---------------------------------------------------------------------------
function initGalleryModal() {
  const scrim = document.getElementById('jrpg-scrim');
  const closeBtn = document.getElementById('jrpg-close');
  const prevBtn = document.getElementById('jrpg-prev');
  const nextBtn = document.getElementById('jrpg-next');
  const likeBtn = document.getElementById('jrpg-like');

  const elCode = document.getElementById('jrpg-code');
  const elImg = document.getElementById('jrpg-img');
  const elSpeaker = document.getElementById('jrpg-speaker');
  const elText = document.getElementById('jrpg-text');

  let activeIdx = 0;
  let typeTimer = null;

  const syncCardLikes = () => {
    ARTWORKS.forEach((art) => {
      const badge = document.querySelector(`[data-like-count="${art.id}"]`);
      if (badge) badge.textContent = `♥ ${art.likes}`;
    });
  };
  syncCardLikes();

  const typeStory = (fullText) => {
    clearInterval(typeTimer);
    if (!elText) return;
    elText.textContent = '';
    let i = 0;
    typeTimer = setInterval(() => {
      i += 2;
      elText.textContent = fullText.slice(0, i);
      if (i >= fullText.length) {
        clearInterval(typeTimer);
      }
    }, 24);
  };

  const renderModal = (idx) => {
    activeIdx = (idx + ARTWORKS.length) % ARTWORKS.length;
    const item = ARTWORKS[activeIdx];
    if (elCode) elCode.textContent = `${item.code} · ${item.title}`;
    if (elImg) {
      elImg.src = item.image;
      elImg.alt = item.title;
    }
    if (elSpeaker) elSpeaker.textContent = item.speaker;
    if (likeBtn) likeBtn.textContent = `♥ 点亮爱心 (${item.likes})`;
    typeStory(item.story);
  };

  const openModal = (idx) => {
    renderModal(idx);
    scrim?.classList.add('is-open');
    scrim?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    sfx.playSwitch();
  };

  const closeModal = () => {
    clearInterval(typeTimer);
    scrim?.classList.remove('is-open');
    scrim?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    sfx.playClick();
  };

  document.querySelectorAll('[data-art-id]').forEach((card) => {
    card.addEventListener('click', () => {
      const idx = ARTWORKS.findIndex((a) => a.id === card.dataset.artId);
      if (idx !== -1) openModal(idx);
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  scrim?.addEventListener('click', (e) => {
    if (e.target === scrim) closeModal();
  });

  prevBtn?.addEventListener('click', () => {
    sfx.playClick();
    renderModal(activeIdx - 1);
  });

  nextBtn?.addEventListener('click', () => {
    sfx.playClick();
    renderModal(activeIdx + 1);
  });

  likeBtn?.addEventListener('click', (e) => {
    const item = ARTWORKS[activeIdx];
    item.likes += 1;
    likeBtn.textContent = `♥ 点亮爱心 (${item.likes})`;
    syncCardLikes();
    sfx.playStar();
    const rect = likeBtn.getBoundingClientRect();
    spawnHeartParticle(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top);
  });

  window.addEventListener('keydown', (e) => {
    if (!scrim?.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') renderModal(activeIdx - 1);
    if (e.key === 'ArrowRight') renderModal(activeIdx + 1);
  });
}

// ---------------------------------------------------------------------------
// 像素邮筒与本地持久化贴纸留言墙
// ---------------------------------------------------------------------------
function initPostbox() {
  const form = document.getElementById('postbox-form');
  const nameInput = document.getElementById('postbox-name');
  const msgInput = document.getElementById('postbox-msg');
  const statusEl = document.getElementById('postbox-status');
  const wallEl = document.getElementById('sticker-wall');

  const STORAGE_KEY = 'pixel-atelier-notes-v1';
  let notes = DEFAULT_NOTES;

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length > 0) notes = saved;
  } catch {
    notes = DEFAULT_NOTES;
  }

  const renderWall = () => {
    if (!wallEl) return;
    wallEl.innerHTML = '';
    notes.slice(0, 6).forEach((note) => {
      const card = document.createElement('article');
      card.className = 'sticker-note';

      const head = document.createElement('div');
      head.className = 'sticker-note__head';
      const authorSpan = document.createElement('span');
      authorSpan.textContent = note.author;
      const timeSpan = document.createElement('span');
      timeSpan.textContent = note.time;
      head.append(authorSpan, timeSpan);

      const body = document.createElement('p');
      body.className = 'sticker-note__text';
      body.textContent = note.text;

      card.append(head, body);
      wallEl.appendChild(card);
    });
  };

  renderWall();

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const author = (nameInput?.value || '').trim() || '匿名像素旅人';
    const text = (msgInput?.value || '').trim();

    if (!text) {
      if (statusEl) statusEl.textContent = '请先写下一句像素留言再投递！';
      msgInput?.focus();
      return;
    }

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    notes = [{ author, time: `${hh}:${mm}`, text }, ...notes].slice(0, 12);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // 忽略存储配额限制
    }

    renderWall();
    if (msgInput) msgInput.value = '';
    if (statusEl) statusEl.textContent = '信封已飞入邮筒并贴至右侧留言墙！';
    sfx.playMail();
    showToast(`已投递像素信封 · 来自 ${author}`);
  });
}

// ---------------------------------------------------------------------------
// 主入口启动
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const starCountEl = document.getElementById('star-count');
  const starBoxEl = document.getElementById('star-counter');
  const dialogueEl = document.getElementById('diorama-dialogue-text');
  const skyToggleBtn = document.getElementById('diorama-sky-btn');
  const jumpBtn = document.getElementById('diorama-jump-btn');

  let stars = 0;
  const addStar = (n = 1) => {
    stars += n;
    if (starCountEl) starCountEl.textContent = String(stars).padStart(2, '0');
    if (starBoxEl) {
      starBoxEl.classList.remove('is-bump');
      void starBoxEl.offsetWidth;
      starBoxEl.classList.add('is-bump');
    }
  };

  const dioramaCanvas = document.getElementById('diorama-canvas');
  const diorama = dioramaCanvas
    ? new PixelDiorama(dioramaCanvas, {
        onStarCollect: addStar,
        onDialogue: (msg) => {
          if (dialogueEl) dialogueEl.textContent = msg;
        },
      })
    : null;

  skyToggleBtn?.addEventListener('click', () => {
    const isNight = diorama?.toggleSky();
    skyToggleBtn.textContent = isNight ? '☀ 切回晴昼' : '☾ 切换星夜';
  });

  jumpBtn?.addEventListener('click', () => {
    diorama?.jump();
  });

  initCartridgeAndAudio(diorama);

  new PixelEditor({
    onSendToDiorama: (grid) => diorama?.setCustomPet(grid),
    onToast: showToast,
  });

  new PocketSequencer({ onToast: showToast });
  initGalleryModal();
  initPostbox();

  // 顶部 HUD 导航随滚动自动高亮当前章节
  const navLinks = Array.from(document.querySelectorAll('.hud-nav__link'));
  const navSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const syncNav = () => {
    const marker = window.scrollY + window.innerHeight * 0.32;
    let activeHref = '#top';
    for (const sec of navSections) {
      if (sec.offsetTop <= marker) activeHref = `#${sec.id}`;
    }
    navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === activeHref));
  };
  window.addEventListener('scroll', syncNav, { passive: true });
  syncNav();
});
