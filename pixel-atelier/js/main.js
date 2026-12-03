/**
 * PIXEL ATELIER · 像素工坊 — 主控制编排
 * 协调：中英双语国际化切换、三卡带全局配色切换、8-bit 音效开关、星尘计数、首屏天台、
 * 16×16 画板精灵联动、现代像素艺术画廊 + JRPG 打字机展签弹窗、音乐盒与像素留言墙。
 */

import { initI18n, onLangChange, t, toggleLang } from './i18n.js';
import { sfx } from './sfx.js';
import { PixelDiorama } from './diorama.js';
import { PixelEditor } from './pixel-editor.js';
import { PocketSequencer } from './sequencer.js';

const ARTWORKS = [
  { id: 'study', image: './assets/images/pixel-study.jpg', likes: 42 },
  { id: 'greenhouse', image: './assets/images/pixel-greenhouse.jpg', likes: 58 },
  { id: 'station', image: './assets/images/pixel-station.jpg', likes: 64 },
];

const DEFAULT_NOTES = [
  { presetId: 'n1', time: 'DAY 01' },
  { presetId: 'n2', time: 'DAY 02' },
  { presetId: 'n3', time: 'DAY 03' },
  { presetId: 'n4', time: 'DAY 04' },
];

// 兼容旧版 localStorage 中未带 presetId 的默认留言，使其同样支持实时双语切换
const LEGACY_PRESET_BY_TIME = {
  'DAY 01': { presetId: 'n1', author: '工坊主理人' },
  'DAY 02': { presetId: 'n2', author: '橘猫 02' },
  'DAY 03': { presetId: 'n3', author: '星海旅人' },
  'DAY 04': { presetId: 'n4', author: '掌机玩家' },
};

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
// 三卡带主题切换 + 音效开关 + 语言切换按钮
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

  let saved = null;
  try {
    saved = localStorage.getItem('pixel-atelier-cartridge');
  } catch {
    saved = null;
  }
  const initial = LABELS[saved] ? saved : 'sunny';

  const applyCartridge = (name, announce = false) => {
    html.setAttribute('data-cartridge', name);
    try {
      localStorage.setItem('pixel-atelier-cartridge', name);
    } catch {
      // 忽略存储限制
    }
    diorama?.setCartridge(name);

    buttons.forEach((btn) => {
      const active = btn.dataset.setCartridge === name;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (footerLabel) footerLabel.textContent = LABELS[name];
    if (announce) {
      sfx.playSwitch();
      showToast(t('toast.cartridge', { label: LABELS[name] }));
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
    sfxBtn.textContent = t(sfx.enabled ? 'sfx.on' : 'sfx.off');
  };
  updateSfxUI();
  sfxBtn?.addEventListener('click', () => {
    sfx.setEnabled(!sfx.enabled);
    updateSfxUI();
    showToast(t(sfx.enabled ? 'toast.sfxOn' : 'toast.sfxOff'));
  });

  // 极简中英切换按钮
  const langBtn = document.getElementById('lang-toggle');
  langBtn?.addEventListener('click', () => {
    toggleLang();
    sfx.playSwitch();
    showToast(t('toast.langSwitched'));
  });

  return { refreshLanguage: updateSfxUI };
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

  const typeStory = (fullText, instant = false) => {
    clearInterval(typeTimer);
    if (!elText) return;
    if (instant) {
      elText.textContent = fullText;
      return;
    }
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

  const renderModal = (idx, { instant = false } = {}) => {
    activeIdx = (idx + ARTWORKS.length) % ARTWORKS.length;
    const item = ARTWORKS[activeIdx];
    const code = t(`art.${item.id}.code`);
    const title = t(`art.${item.id}.title`);
    const speaker = t(`art.${item.id}.speaker`);
    const story = t(`art.${item.id}.story`);

    if (elCode) elCode.textContent = `${code} · ${title}`;
    if (elImg) {
      elImg.src = item.image;
      elImg.alt = title;
    }
    if (elSpeaker) elSpeaker.textContent = speaker;
    if (likeBtn) likeBtn.textContent = t('jrpg.likeCount', { count: item.likes });
    typeStory(story, instant);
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
    likeBtn.textContent = t('jrpg.likeCount', { count: item.likes });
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

  return {
    refreshLanguage() {
      if (scrim?.classList.contains('is-open')) {
        renderModal(activeIdx, { instant: true });
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 像素邮筒与本地持久化贴纸留言墙
// ---------------------------------------------------------------------------
function normalizeNote(note) {
  if (!note || typeof note !== 'object') return null;
  if (note.presetId) return note;
  const legacy = LEGACY_PRESET_BY_TIME[note.time];
  if (legacy && note.author === legacy.author) {
    return { presetId: legacy.presetId, time: note.time };
  }
  return note;
}

function initPostbox() {
  const form = document.getElementById('postbox-form');
  const nameInput = document.getElementById('postbox-name');
  const msgInput = document.getElementById('postbox-msg');
  const statusEl = document.getElementById('postbox-status');
  const wallEl = document.getElementById('sticker-wall');

  const STORAGE_KEY = 'pixel-atelier-notes-v1';
  let notes = [...DEFAULT_NOTES];
  let statusKey = 'postbox.status.ready';

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length > 0) {
      notes = saved.map(normalizeNote).filter(Boolean);
    }
  } catch {
    notes = [...DEFAULT_NOTES];
  }

  const syncStatus = () => {
    if (statusEl) statusEl.textContent = t(statusKey);
  };

  const renderWall = () => {
    if (!wallEl) return;
    wallEl.innerHTML = '';
    notes.slice(0, 6).forEach((note) => {
      const card = document.createElement('article');
      card.className = 'sticker-note';

      const head = document.createElement('div');
      head.className = 'sticker-note__head';
      const authorSpan = document.createElement('span');
      authorSpan.textContent = note.presetId ? t(`postbox.note.${note.presetId}.author`) : note.author;
      const timeSpan = document.createElement('span');
      timeSpan.textContent = note.time;
      head.append(authorSpan, timeSpan);

      const body = document.createElement('p');
      body.className = 'sticker-note__text';
      body.textContent = note.presetId ? t(`postbox.note.${note.presetId}.text`) : note.text;

      card.append(head, body);
      wallEl.appendChild(card);
    });
  };

  renderWall();
  syncStatus();

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const author = (nameInput?.value || '').trim() || t('postbox.anon');
    const text = (msgInput?.value || '').trim();

    if (!text) {
      statusKey = 'postbox.status.empty';
      syncStatus();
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
    statusKey = 'postbox.status.sent';
    syncStatus();
    sfx.playMail();
    showToast(t('postbox.toast.sent', { author }));
  });

  return {
    refreshLanguage() {
      renderWall();
      syncStatus();
    },
  };
}

// ---------------------------------------------------------------------------
// 主入口启动
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initI18n();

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

  const syncSkyBtn = () => {
    if (!skyToggleBtn) return;
    skyToggleBtn.textContent = t(diorama?.isNight ? 'diorama.skyToDay' : 'diorama.skyToNight');
  };
  syncSkyBtn();

  skyToggleBtn?.addEventListener('click', () => {
    diorama?.toggleSky();
    syncSkyBtn();
  });

  jumpBtn?.addEventListener('click', () => {
    diorama?.jump();
  });

  const audio = initCartridgeAndAudio(diorama);

  const editor = new PixelEditor({
    onSendToDiorama: (grid) => diorama?.setCustomPet(grid),
    onToast: showToast,
  });

  const sequencer = new PocketSequencer({ onToast: showToast });
  const gallery = initGalleryModal();
  const postbox = initPostbox();

  // 语言实时切换联动：立即重渲染所有 JS 动态文案与交互状态，无需刷新页面
  onLangChange(() => {
    syncSkyBtn();
    diorama?.refreshLanguage();
    editor?.refreshLanguage();
    sequencer?.refreshLanguage();
    gallery?.refreshLanguage();
    postbox?.refreshLanguage();
    audio?.refreshLanguage();
  });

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
