/**
 * SOLA · 素境 — 主交互与状态编排引擎
 * 涵盖：双语国际化协同、双高定主题切换、滚动进度与入场动效、磁吸按钮、精密指针光环、
 * 材质光感实验室与取色复制、昼夜光影对比滑块、Bento 追光卡片与侧滑详情抽屉、预约反馈。
 */

import { LuminousField } from './canvas-field.js';
import { initI18n, getLang, onLangChange, t } from './i18n.js';

const MATERIALS = {
  plaster: {
    id: 'plaster',
    hudName: {
      zh: '温石石膏 · TRAVERTINE & PLASTER',
      en: 'TRAVERTINE & PLASTER',
    },
    specs: 'ALBEDO 0.88 · ROUGHNESS 0.74 · 3200K',
    tint: 'radial-gradient(circle at 30% 20%, rgba(214, 186, 152, 0.45), transparent 70%)',
    swatches: [
      { hex: '#F5F3EF', label: { zh: '宣纸白', en: 'Alabaster Paper' } },
      { hex: '#E3DDD2', label: { zh: '石灰暖', en: 'Warm Lime' } },
      { hex: '#BFA98E', label: { zh: '沙丘棕', en: 'Dune Taupe' } },
      { hex: '#3A352F', label: { zh: '深岩影', en: 'Deep Basalt' } },
    ],
  },
  titanium: {
    id: 'titanium',
    hudName: {
      zh: '拉丝钛金 · BRUSHED TITANIUM',
      en: 'BRUSHED TITANIUM',
    },
    specs: 'METALNESS 0.92 · ANISOTROPY 0.64 · 4600K',
    tint: 'radial-gradient(circle at 70% 30%, rgba(200, 165, 126, 0.38), transparent 68%)',
    swatches: [
      { hex: '#D8CFC2', label: { zh: '原钛亮', en: 'Raw Titanium' } },
      { hex: '#A8947A', label: { zh: '香槟金', en: 'Champagne Bronze' } },
      { hex: '#4B4845', label: { zh: '深石墨', en: 'Deep Graphite' } },
      { hex: '#141416', label: { zh: '曜石黑', en: 'Obsidian Ink' } },
    ],
  },
  glass: {
    id: 'glass',
    hudName: {
      zh: '长虹琉璃 · FLUTED OPTICAL GLASS',
      en: 'FLUTED OPTICAL GLASS',
    },
    specs: 'IOR 1.52 · TRANSMISSION 0.91 · 3800K',
    tint: 'radial-gradient(circle at 45% 40%, rgba(235, 206, 164, 0.5), transparent 70%)',
    swatches: [
      { hex: '#FAF8F3', label: { zh: '晨雾光', en: 'Morning Mist' } },
      { hex: '#DFC7A7', label: { zh: '琥珀折射', en: 'Amber Caustic' } },
      { hex: '#9D8C78', label: { zh: '柔焦灰', en: 'Soft Pewter' } },
      { hex: '#282522', label: { zh: '幽深底', en: 'Shadow Slate' } },
    ],
  },
};

const CHAPTERS = [
  {
    id: 'vessel',
    image: './assets/images/material-plaster.jpg',
    zh: {
      chapter: 'CHAPTER 01 / 器物与空间',
      title: '石膏与洞石的静物秩序',
      en: 'Vessel & Architectural Quiet',
      status: '概念定稿',
      story:
        '第一条探索线索聚焦于“不喧哗的物理存在”。以天然洞石与哑光石膏的微孔肌理为灵感，在建筑几何比例与温润触感之间建立平衡。当未来真实器物落地时，它不应抢占空间注意力，而应像自然光影般安静融入日常。',
      specs: [
        ['美学关键词', '克制几何 / 漫反射 / 温石触感'],
        ['主体材质构想', '天然洞石、微粒哑光陶瓷、拉丝暖铜'],
        ['光影响应', '低眩光柔漫反射（Roughness 0.74）'],
        ['当前阶段', '视觉与比例基准已确立，待器物置入'],
      ],
    },
    en: {
      chapter: 'CHAPTER 01 / VESSEL & SPACE',
      title: 'Stillness in Plaster & Travertine',
      en: 'Architectural Still Life — Edition 01',
      status: 'CONCEPT LOCKED',
      story:
        'Our first inquiry centers on unhurried physical presence. Inspired by the micro-porous grain of natural travertine and matte plaster, it balances architectural proportion with tactile warmth. When the physical vessel arrives, it will never compete for attention—settling into daily life as quietly as daylight.',
      specs: [
        ['Aesthetic Axis', 'Restrained Geometry / Diffuse Light / Mineral Tactility'],
        ['Primary Materials', 'Natural Travertine, Matte Fine Ceramic, Brushed Bronze'],
        ['Light Response', 'Low-Glare Soft Diffusion (Roughness 0.74)'],
        ['Current Stage', 'Visual & Proportional Baseline Locked'],
      ],
    },
  },
  {
    id: 'acoustic',
    image: './assets/images/material-titanium.jpg',
    zh: {
      chapter: 'CHAPTER 02 / 声学与金属',
      title: '精密切削的静默声场',
      en: 'Acoustic Monolith Study',
      status: '声学构想',
      story:
        '将工业设计的精密感转化为可触摸的雕塑语言。整块 CNC 切削拉丝原色钛金与香槟氧化铝，配合微米级同心圆声学孔阵，剔除一切多余按键与指示灯，让声音在视觉静默中自然流动。',
      specs: [
        ['美学关键词', '精密工程 / 各向异性金属光泽'],
        ['主体材质构想', '五级拉丝钛金属、阳极氧化香槟铝'],
        ['交互形态', '无级阻尼旋钮与微距光环反馈'],
        ['当前阶段', '工业设计语言预览阶段'],
      ],
    },
    en: {
      chapter: 'CHAPTER 02 / ACOUSTIC MONOLITH',
      title: 'Precision-Milled Silent Acoustics',
      en: 'Industrial Form — Edition 02',
      status: 'ACOUSTIC STUDY',
      story:
        'Translating industrial precision into sculptural calm. Milled from solid brushed raw titanium and champagne anodized aluminum with a micron-drilled concentric acoustic matrix, it eliminates extraneous buttons and indicators so sound flows effortlessly from visual silence.',
      specs: [
        ['Aesthetic Axis', 'Precision Engineering / Anisotropic Metallic Sheen'],
        ['Primary Materials', 'Grade 5 Brushed Titanium, Anodized Champagne Aluminum'],
        ['Interaction Form', 'Stepless Damped Rotary Dial & Micro Halo Feedback'],
        ['Current Stage', 'Industrial Language Preview'],
      ],
    },
  },
  {
    id: 'optics',
    image: './assets/images/material-glass.jpg',
    zh: {
      chapter: 'CHAPTER 03 / 光学与界面',
      title: '穿过长虹琉璃的柔和边界',
      en: 'Refraction & Soft Interface',
      status: '交互原型',
      story:
        '数字界面不必冰冷锐利。我们研究光线穿过长虹磨砂玻璃时的焦散与柔和衰减，把光学的通透层次转译为前端交互中的磨砂玻璃、极细 1px 分隔与温润过渡动效，令每一次点击与滑动都充满呼吸感。',
      specs: [
        ['美学关键词', '光学折射 / 柔焦景深 / 轻盈层级'],
        ['核心特征', '实时双色温自适应与微噪点质感'],
        ['动效基准', '60fps 物理阻尼与指数缓动曲线'],
        ['当前阶段', '已直接应用于本站交互体系'],
      ],
    },
    en: {
      chapter: 'CHAPTER 03 / REFRACTION OS',
      title: 'Soft Boundaries Through Fluted Glass',
      en: 'Optical Interface — Edition 03',
      status: 'INTERACTION PROTOTYPE',
      story:
        'Digital interfaces need not feel cold or sharp. Studying how light refracts and softens through fluted frosted glass, we translate optical depth into translucent surfaces, 1px hairline divisions, and tempered motion—giving every interaction measured breath.',
      specs: [
        ['Aesthetic Axis', 'Optical Refraction / Soft Depth / Weightless Layers'],
        ['Core Signature', 'Dual Color-Temperature Adaptation & Micro-Grain Texture'],
        ['Motion Standard', '60fps Physical Damping & Exponential Easing'],
        ['Current Stage', 'Live Across This Digital Gallery'],
      ],
    },
  },
  {
    id: 'pavilion',
    image: './assets/images/pavilion-day.jpg',
    zh: {
      chapter: 'CHAPTER 04 / 素境实体展廊',
      title: '随时间呼吸的光影空间',
      en: 'The Pavilion — Light Over Time',
      status: '空间筹备',
      story:
        '展厅本身即是第一件作品。从清晨天窗斜射的温石昼光，到入夜后柔和勾勒建筑轮廓的曜石微光，空间与网站共享同一套昼夜双高定色彩哲学——等待未来真正值得呈现的作品正式入驻。',
      specs: [
        ['美学关键词', '昼夜双境 / 建筑单点透视 / 永恒留白'],
        ['光环境系统', '3200K 晨昼自然光 ↔ 2400K 暮色洗墙光'],
        ['承载定位', '品牌概念发布与未来产品陈列中枢'],
        ['当前阶段', '数字空间已先行开放预览'],
      ],
    },
    en: {
      chapter: 'CHAPTER 04 / THE PAVILION',
      title: 'A Space That Breathes With Light',
      en: 'Architectural Vessel — Edition 04',
      status: 'SPATIAL PREP',
      story:
        'The gallery itself is our inaugural work. From morning skylights grazing warm travertine walls to soft obsidian perimeter washes after dusk, both physical architecture and digital pavilion share one dual-atmosphere palette—awaiting objects worthy of the room.',
      specs: [
        ['Aesthetic Axis', 'Dual Atmospheres / One-Point Perspective / Timeless Space'],
        ['Lighting System', '3200K Morning Daylight ↔ 2400K Evening Wall-Wash'],
        ['Spatial Role', 'Flagship Concept Showcase & Future Editions Hub'],
        ['Current Stage', 'Digital Pavilion Open for Preview'],
      ],
    },
  },
];

// ---------------------------------------------------------------------------
// 1. 轻提示 Toast
// ---------------------------------------------------------------------------
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2200);
}

// ---------------------------------------------------------------------------
// 2. 双高定主题系统（浅色温石宣纸 / 深色曜石微光）
// ---------------------------------------------------------------------------
function initTheme(field) {
  const html = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const toggleText = document.getElementById('theme-toggle-text');
  const heroThemeBtn = document.getElementById('hero-theme-btn');
  const footerThemeLabel = document.getElementById('footer-theme-label');

  let saved = null;
  try {
    saved = localStorage.getItem('sola-theme');
  } catch {
    saved = null;
  }
  let currentTheme = saved === 'obsidian' ? 'obsidian' : 'alabaster';

  const syncThemeLabels = () => {
    const isObsidian = currentTheme === 'obsidian';
    if (toggleText) {
      toggleText.textContent = isObsidian
        ? t('theme.obsidianToggle')
        : t('theme.alabasterToggle');
    }
    if (heroThemeBtn) {
      const labelEl = heroThemeBtn.querySelector('.btn__label');
      if (labelEl) {
        labelEl.textContent = isObsidian
          ? t('theme.heroToAlabaster')
          : t('theme.heroToObsidian');
      }
    }
    if (footerThemeLabel) {
      footerThemeLabel.textContent = isObsidian
        ? t('theme.footerObsidian')
        : t('theme.footerAlabaster');
    }
  };

  const applyTheme = (theme, announce = false) => {
    currentTheme = theme;
    html.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('sola-theme', theme);
    } catch {
      // 忽略存储受限异常
    }
    field?.setTheme(theme);
    syncThemeLabels();

    if (announce) {
      showToast(theme === 'obsidian' ? t('theme.toastObsidian') : t('theme.toastAlabaster'));
    }
  };

  applyTheme(currentTheme, false);
  onLangChange(syncThemeLabels);

  const toggle = () => {
    applyTheme(currentTheme === 'alabaster' ? 'obsidian' : 'alabaster', true);
  };

  toggleBtn?.addEventListener('click', toggle);
  heroThemeBtn?.addEventListener('click', toggle);
}

// ---------------------------------------------------------------------------
// 3. 顶部导航状态、阅读进度条与滚动入场动效
// ---------------------------------------------------------------------------
function initScrollExperience() {
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      header?.classList.toggle('is-scrolled', scrollY > 24);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio})`;
      }

      // 导航锚点激活状态
      const marker = scrollY + window.innerHeight * 0.34;
      let activeId = '';
      for (const sec of sections) {
        if (sec.offsetTop <= marker) {
          activeId = `#${sec.id}`;
        }
      }
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === activeId);
      });

      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // IntersectionObserver 丝滑入场
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealNodes.forEach((el) => io.observe(el));
  } else {
    revealNodes.forEach((el) => el.classList.add('is-revealed'));
  }
}

// ---------------------------------------------------------------------------
// 4. 磁吸按钮与精密指针光环
// ---------------------------------------------------------------------------
function initTactileControls() {
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!isFinePointer) return;

  // 磁吸按钮
  document.querySelectorAll('[data-magnetic]').forEach((btn) => {
    const strength = 0.24;
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = 'translate3d(0, 0, 0)';
    });
  });

  // 克制随行指针光环
  const ring = document.getElementById('cursor-ring');
  const ringLabel = document.getElementById('cursor-ring-label');
  if (!ring || !ringLabel) return;

  let rx = -100;
  let ry = -100;
  let tx = -100;
  let ty = -100;
  let activeCursorEl = null;

  window.addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      ring.classList.add('is-visible');
    },
    { passive: true }
  );

  document.addEventListener('pointerleave', () => {
    ring.classList.remove('is-visible');
  });

  document.querySelectorAll('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => {
      activeCursorEl = el;
      ringLabel.textContent = el.getAttribute('data-cursor') || '';
      ring.classList.add('is-active');
    });
    el.addEventListener('pointerleave', () => {
      if (activeCursorEl === el) activeCursorEl = null;
      ring.classList.remove('is-active');
    });
  });

  onLangChange(() => {
    if (activeCursorEl) {
      ringLabel.textContent = activeCursorEl.getAttribute('data-cursor') || '';
    }
  });

  const animateRing = () => {
    rx += (tx - rx) * 0.18;
    ry += (ty - ry) * 0.18;
    const half = ring.classList.contains('is-active') ? 31 : 14;
    ring.style.transform = `translate3d(${(rx - half).toFixed(1)}px, ${(ry - half).toFixed(1)}px, 0)`;
    requestAnimationFrame(animateRing);
  };
  animateRing();
}

// ---------------------------------------------------------------------------
// 5. 材质与光感实验室（切换材质 + 实时光学曝光调节 + 取色复制）
// ---------------------------------------------------------------------------
function initMaterialLab() {
  const options = Array.from(document.querySelectorAll('.material-option'));
  const stageImgs = Array.from(document.querySelectorAll('.lab-stage__img'));
  const stageTint = document.getElementById('lab-stage-tint');
  const hudName = document.getElementById('lab-hud-name');
  const hudSpecs = document.getElementById('lab-hud-specs');
  const swatchesWrap = document.getElementById('lab-swatches');
  const exposureRange = document.getElementById('lab-exposure');
  const exposureOut = document.getElementById('lab-exposure-val');

  let activeKey = 'plaster';

  const applyExposure = () => {
    const val = Number(exposureRange?.value ?? 0);
    const brightness = 1 + val * 0.004;
    const contrast = 1 + Math.abs(val) * 0.0018;
    const saturate = 1 + val * 0.003;

    stageImgs.forEach((img) => {
      img.style.filter = `brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${saturate.toFixed(3)})`;
    });

    if (stageTint) {
      stageTint.style.opacity = val > 0 ? String(Math.min(0.7, val / 70)) : '0';
    }

    if (exposureOut) {
      const sign = val > 0 ? '+' : '';
      exposureOut.textContent = `${sign}${(val / 50).toFixed(2)} EV`;
    }
  };

  const renderSwatches = (swatches) => {
    if (!swatchesWrap) return;
    const lang = getLang();
    swatchesWrap.innerHTML = '';
    swatches.forEach((item) => {
      const localizedLabel = item.label[lang] || item.label.en;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.title = t('lab.swatchTitle', { label: localizedLabel, hex: item.hex });
      btn.innerHTML = `
        <span class="swatch__chip" style="background-color: ${item.hex}"></span>
        <span class="swatch__hex">${item.hex}</span>
      `;
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(item.hex);
        } catch {
          // 剪贴板不可用时静默回退
        }
        const currentLabel = item.label[getLang()] || item.label.en;
        showToast(t('lab.swatchCopied', { hex: item.hex, label: currentLabel }));
      });
      swatchesWrap.appendChild(btn);
    });
  };

  const selectMaterial = (key) => {
    const data = MATERIALS[key];
    if (!data) return;
    activeKey = key;
    const lang = getLang();

    options.forEach((btn) => {
      const active = btn.dataset.material === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    stageImgs.forEach((img) => {
      img.classList.toggle('is-active', img.dataset.materialImg === key);
    });

    if (stageTint) stageTint.style.background = data.tint;
    if (hudName) hudName.textContent = data.hudName[lang] || data.hudName.en;
    if (hudSpecs) hudSpecs.textContent = data.specs;

    renderSwatches(data.swatches);
    applyExposure();
  };

  options.forEach((btn) => {
    btn.addEventListener('click', () => selectMaterial(btn.dataset.material));
  });

  exposureRange?.addEventListener('input', applyExposure);
  selectMaterial(activeKey);
  onLangChange(() => selectMaterial(activeKey));
}

// ---------------------------------------------------------------------------
// 6. 交互式昼夜光影建筑对比滑块 (Before / After Split Viewer)
// ---------------------------------------------------------------------------
function initSplitViewer() {
  const viewer = document.getElementById('split-viewer');
  const readout = document.getElementById('split-readout');
  const presetBtns = Array.from(document.querySelectorAll('[data-split-preset]'));
  if (!viewer) return;

  let currentPct = 52;
  let dragging = false;

  const updateReadout = () => {
    if (!readout) return;
    const dayShare = Math.round(currentPct);
    const nightShare = 100 - dayShare;
    readout.textContent = t('lightSpace.readout', {
      day: String(dayShare).padStart(2, '0'),
      night: String(nightShare).padStart(2, '0'),
    });
  };

  const setSplit = (pct, smooth = false) => {
    currentPct = Math.min(96, Math.max(4, pct));
    if (smooth) {
      viewer.classList.add('is-animating');
      setTimeout(() => viewer.classList.remove('is-animating'), 440);
    }
    viewer.style.setProperty('--split', `${currentPct.toFixed(1)}%`);
    viewer.setAttribute('aria-valuenow', String(Math.round(currentPct)));

    updateReadout();

    presetBtns.forEach((btn) => {
      const target = Number(btn.dataset.splitPreset);
      btn.classList.toggle('is-active', Math.abs(currentPct - target) < 6);
    });
  };

  const updateFromClientX = (clientX) => {
    const rect = viewer.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(pct);
  };

  viewer.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dragging = true;
    viewer.classList.add('is-dragging');
    try {
      viewer.setPointerCapture(e.pointerId);
    } catch {
      // 某些合成事件下忽略指针捕获异常
    }
    window.getSelection?.()?.removeAllRanges?.();
    updateFromClientX(e.clientX);
  });

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    },
    { passive: true }
  );

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    viewer.classList.remove('is-dragging');
  };

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplit(currentPct - 4);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplit(currentPct + 4);
    }
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setSplit(Number(btn.dataset.splitPreset), true);
    });
  });

  setSplit(currentPct);
  onLangChange(updateReadout);
}

// ---------------------------------------------------------------------------
// 7. Bento 追光展廊与侧滑详情抽屉
// ---------------------------------------------------------------------------
function initGalleryAndDrawer() {
  const cards = Array.from(document.querySelectorAll('.showcase-card'));
  const scrim = document.getElementById('drawer-scrim');
  const drawer = document.getElementById('editorial-drawer');
  const closeBtn = document.getElementById('drawer-close');
  const prevBtn = document.getElementById('drawer-prev');
  const nextBtn = document.getElementById('drawer-next');

  const elChapter = document.getElementById('drawer-chapter');
  const elImg = document.getElementById('drawer-img');
  const elTitle = document.getElementById('drawer-title');
  const elEn = document.getElementById('drawer-en');
  const elStory = document.getElementById('drawer-story');
  const elSpecs = document.getElementById('drawer-specs');

  let activeIndex = 0;

  // 追光追踪
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });

    card.addEventListener('click', () => {
      const idx = CHAPTERS.findIndex((c) => c.id === card.dataset.chapter);
      if (idx !== -1) openDrawer(idx);
    });
  });

  const renderDrawer = (index) => {
    activeIndex = (index + CHAPTERS.length) % CHAPTERS.length;
    const raw = CHAPTERS[activeIndex];
    const lang = getLang();
    const item = raw[lang] || raw.en;

    if (elChapter) elChapter.textContent = `${item.chapter} · ${item.status}`;
    if (elImg) {
      elImg.src = raw.image;
      elImg.alt = item.title;
    }
    if (elTitle) elTitle.textContent = item.title;
    if (elEn) elEn.textContent = item.en;
    if (elStory) elStory.textContent = item.story;
    if (elSpecs) {
      elSpecs.innerHTML = item.specs
        .map(
          ([k, v]) => `
            <div class="drawer__spec-row">
              <span class="drawer__spec-key">${k}</span>
              <span class="drawer__spec-val">${v}</span>
            </div>
          `
        )
        .join('');
    }
  };

  const openDrawer = (index) => {
    renderDrawer(index);
    scrim?.classList.add('is-open');
    drawer?.classList.add('is-open');
    drawer?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
  };

  const closeDrawer = () => {
    scrim?.classList.remove('is-open');
    drawer?.classList.remove('is-open');
    drawer?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
  };

  closeBtn?.addEventListener('click', closeDrawer);
  scrim?.addEventListener('click', closeDrawer);
  prevBtn?.addEventListener('click', () => renderDrawer(activeIndex - 1));
  nextBtn?.addEventListener('click', () => renderDrawer(activeIndex + 1));

  window.addEventListener('keydown', (e) => {
    if (!drawer?.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeDrawer();
    if (e.key === 'ArrowLeft') renderDrawer(activeIndex - 1);
    if (e.key === 'ArrowRight') renderDrawer(activeIndex + 1);
  });

  // 初始化即同步一次当前语言内容，且语言切换时实时刷新抽屉
  renderDrawer(activeIndex);
  onLangChange(() => renderDrawer(activeIndex));
}

// ---------------------------------------------------------------------------
// 8. 预约启幕表单与实时本地时钟
// ---------------------------------------------------------------------------
function initWaitlistAndClock() {
  const form = document.getElementById('waitlist-form');
  const input = document.getElementById('waitlist-email');
  const feedback = document.getElementById('waitlist-feedback');
  const ticket = document.getElementById('waitlist-ticket');
  const ticketNo = document.getElementById('waitlist-ticket-no');
  const ticketEmail = document.getElementById('waitlist-ticket-email');
  const resetBtn = document.getElementById('waitlist-reset');

  let hasValidationError = false;

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = (input?.value || '').trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!valid) {
      hasValidationError = true;
      if (feedback) {
        feedback.textContent = t('invitation.invalidEmail');
        feedback.classList.add('is-error');
      }
      input?.focus();
      return;
    }

    hasValidationError = false;
    if (feedback) {
      feedback.textContent = '';
      feedback.classList.remove('is-error');
    }

    const serial = `SOLA-${String(Math.floor(1040 + Math.random() * 8900))}`;
    if (ticketNo) ticketNo.textContent = `INVITE #${serial}`;
    if (ticketEmail) ticketEmail.textContent = email;

    form.style.display = 'none';
    ticket?.classList.add('is-visible');
    showToast(t('invitation.reservedToast', { serial }));
  });

  resetBtn?.addEventListener('click', () => {
    hasValidationError = false;
    ticket?.classList.remove('is-visible');
    if (form) form.style.display = 'flex';
    if (input) {
      input.value = '';
      input.focus();
    }
  });

  // 页脚微距实时时钟
  const clockEl = document.getElementById('footer-clock');
  const updateClock = () => {
    if (!clockEl) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    clockEl.textContent = t('footer.clock', { time: `${hh}:${mm}:${ss}` });
  };
  updateClock();
  setInterval(updateClock, 1000);

  onLangChange(() => {
    if (hasValidationError && feedback) {
      feedback.textContent = t('invitation.invalidEmail');
    }
    updateClock();
  });
}

// ---------------------------------------------------------------------------
// 启动总入口
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initI18n({
    onToggle: () => {
      showToast(t('langToggle.toast'));
    },
  });

  const heroCanvas = document.getElementById('hero-canvas');
  const telX = document.getElementById('tel-x');
  const telY = document.getElementById('tel-y');
  const telLux = document.getElementById('tel-lux');

  const field = heroCanvas
    ? new LuminousField(heroCanvas, {
        onTelemetry: ({ x, y, lux }) => {
          if (telX) telX.textContent = x;
          if (telY) telY.textContent = y;
          if (telLux) telLux.textContent = lux;
        },
      })
    : null;

  initTheme(field);
  initScrollExperience();
  initTactileControls();
  initMaterialLab();
  initSplitViewer();
  initGalleryAndDrawer();
  initWaitlistAndClock();
});
