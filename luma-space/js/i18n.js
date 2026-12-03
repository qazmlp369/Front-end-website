/**
 * LUMA Spatial — Self-contained Bilingual (ZH / EN) i18n Engine
 * Protocol: ?lang=en|zh -> localStorage('archive-lang') -> navigator.language (zh* => zh, else en)
 */

const STORAGE_KEY = 'archive-lang';
const SUPPORTED_LANGS = ['zh', 'en'];

const DICT = {
  zh: {
    meta: {
      title: 'LUMA · 光境空间 — Apple 级液态交互体验',
      description:
        'LUMA · 光境空间 — 致敬 Apple Liquid Glass 与 visionOS 空间美学的纯交互视觉体验站。液态虹彩玻璃球、滚动逐字点亮、3D 空间分层拆解与丝滑微交互。',
    },
    nav: {
      brandAria: 'LUMA 光境空间首页',
      linksAria: '体验章节',
      orb: '液态光球',
      kinetic: '光影宣言',
      spatial: '3D 空间层',
      theater: '光幕剧场',
      toys: '丝滑微交互',
      cta: '步入剧场',
      toggleText: 'EN',
      toggleAria: 'Switch to English',
    },
    hero: {
      sectionAria: '液态虹彩玻璃球序幕',
      eyebrow: 'LUMA SPATIAL EXPERIENCE',
      title: '重新感知网页的质感。',
      sub: '没有冗杂的控件与虚构参数。只有流动的光、真实的物理阻尼、立体空间景深，以及令人愉悦的丝滑过渡。',
      moodGroupAria: '切换光境情绪色域',
      moodLabel: '光境色域',
      tip: '移动光标牵引液态光球 · 点击光球激发极光涟漪并切换情绪色域',
    },
    mood: {
      aurora: { label: '极光星海', name: '极光星海 · Aurora' },
      solstice: { label: '琥珀暮金', name: '琥珀暮金 · Solstice' },
      viridian: { label: '翡翠极地', name: '翡翠极地 · Viridian' },
      titanium: { label: '液态钛银', name: '液态钛银 · Prism' },
    },
    toast: {
      moodChanged: '已切换光境情绪 · {name}',
    },
    kinetic: {
      sectionAria: '滚动逐字点亮宣言',
      kicker: '01 · SCROLL-DRIVEN MOTION',
      meterLabel: 'SCROLL PROGRESS',
      segments: [
        { text: '光有了重量，', accent: false },
        { text: '\n界面便有了呼吸。', accent: true },
        { text: '\n在每一次轻触、滑动与停顿之间，', accent: false },
        { text: '重新感知丝滑而克制的数字美学。', accent: false },
      ],
    },
    spatial: {
      sectionAria: '3D 空间分层玻璃视窗',
      kicker: '02 · SPATIAL DEPTH',
      title: '液态玻璃，跃出平面。',
      desc: '四层半透明玻璃界面沿真实 Z 轴悬浮排布。移动鼠标感受镜面高光与景深视差，或点击下方弹性开关一键展开「空间分层拆解」。',
      layer0: 'L0 · DEPTH Z -50',
      layer1: 'L1 · GLASS Z +28',
      layer2: 'L2 · OPTICS Z +106',
      layer3: 'L3 · HUD Z +168',
      winTitle: 'LUMA SPATIAL CANVAS',
      tile1Cap: 'OPTICAL REFRACTION',
      tile2Cap: 'Z-AXIS LAYERS',
      hudLeft: 'SPATIAL MODE',
      hudRight: 'LIQUID GLASS',
      controlAria: '切换 3D 空间视角模式',
      modeFlat: '沉浸平视',
      modeTilt: '立体漫游',
      modeExplode: '空间拆解',
    },
    theater: {
      sectionAria: '液态玻璃动态艺术剧场',
      kicker: '03 · FLUID TRANSITIONS',
      title: '四种光幕，如丝绸般衔接。',
      desc: '从深空黑跃入纯净陶瓷白。点击下方液态胶囊在四种可触摸实时视觉场之间丝滑切换，指针滑过画布即可实时互动。',
      tablistAria: '切换视觉艺术剧场场景',
      tabs: {
        aurora: '极光流场',
        magnetic: '磁力秩序',
        ripples: '空间声环',
        prism: '光学棱镜',
      },
      pauseAria: '暂停自动轮播',
      playAria: '开启自动轮播',
      scenes: [
        {
          id: 'aurora',
          tag: 'EXPERIENCE 01 · AURORA',
          title: '丝绸极光流场',
          desc: '多层柔焦光带如高空极光般缓动。滑动指针轻拨光幕，感受近乎零阻力的流体丝滑感。',
        },
        {
          id: 'magnetic',
          tag: 'EXPERIENCE 02 · MAGNETIC',
          title: '磁力几何秩序',
          desc: '精密排布的微光指针矩阵在静默中待命；光标掠过之处，全场如麦浪般顺滑偏转并泛起微光。',
        },
        {
          id: 'ripples',
          tag: 'EXPERIENCE 03 · ACOUSTIC',
          title: '空间光学涟漪',
          desc: '同心透视光环以不同景深频率呼吸扩散，随指尖坐标产生丝滑的立体视差错位。',
        },
        {
          id: 'prism',
          tag: 'EXPERIENCE 04 · PRISM',
          title: '液态玻璃棱镜',
          desc: '多面磨砂光学棱片将纯白光束拆解为细腻柔和的色散光幕，随指针角度实时折射流动。',
        },
      ],
    },
    toys: {
      sectionAria: '新奇微交互实验卡片',
      kicker: '04 · TACTILE PLAYGROUND',
      title: '指尖下的物理与光。',
      desc: '四枚纯粹为了带来愉悦手感而设计的微交互实验卡——拖拽、轻点、滑过，感受弹簧阻尼与光学折射的细腻回应。',
      spring: {
        eyebrow: 'SPRING PHYSICS',
        title: '胡克弹簧悬浮片',
        desc: '按住中央液态光球向任意方向拉扯再松手，体验真实弹性阻尼回弹。',
        puck: 'DRAG',
      },
      breathe: {
        eyebrow: 'MINDFULNESS MOTION',
        title: '极光呼吸花瓣',
        desc: '多瓣半透明极光随呼吸舒缓绽放。点击画面可切换节奏快慢。',
        stageAria: '点击切换呼吸节奏',
        slow: '深呼吸模式 · 8s / 周期（点击切换）',
        fast: '轻律动模式 · 4s / 周期（点击切换）',
      },
      loupe: {
        eyebrow: 'OPTICAL LOUPE',
        title: '实时光学玻璃透镜',
        desc: '移动指针扫过暗幕点阵，玻璃透镜将柔和提亮并折射经过的每一束微光。',
        pattern: 'LIQUID GLASS',
      },
      palette: {
        eyebrow: 'GLOBAL ATMOSPHERE',
        title: '四重情绪色域切换',
        desc: '点击任意双环金属色球，首屏液态球、呼吸花瓣与剧场光幕将同步丝滑变色。',
        groupAria: '切换全站氛围色域',
      },
    },
    closing: {
      sectionAria: '光境尾声',
      title: '好的界面无需喧哗，指尖触碰的瞬间便已有答案。',
      desc: 'LUMA · 光境空间 — 纯原生前端驱动的液态与空间交互实验。',
      backTop: '返回首屏光球 ↑',
      revisitSpatial: '重温 3D 空间拆解',
      copyright: '© 2026 LUMA SPATIAL EXPERIENCE',
      credit: 'APPLE-INSPIRED LIQUID GLASS & MOTION STUDY',
    },
  },

  en: {
    meta: {
      title: 'LUMA Spatial — Liquid Glass & Motion Experience',
      description:
        'LUMA Spatial — A pure interactive visual study inspired by Apple Liquid Glass and visionOS depth. Real-time iridescent liquid orb, scroll-scrubbed typography, 3D spatial layers, and tactile spring micro-interactions.',
    },
    nav: {
      brandAria: 'LUMA Spatial Home',
      linksAria: 'Experience Sections',
      orb: 'Liquid Orb',
      kinetic: 'Manifesto',
      spatial: 'Spatial Layers',
      theater: 'Light Theater',
      toys: 'Tactile Toys',
      cta: 'Enter Theater',
      toggleText: '中文',
      toggleAria: '切换至中文',
    },
    hero: {
      sectionAria: 'Liquid Iridescent Orb Prelude',
      eyebrow: 'LUMA SPATIAL EXPERIENCE',
      title: 'Rethink the feel of the web.',
      sub: 'No cluttered controls or fabricated specs. Just fluid light, true physical damping, layered spatial depth, and effortlessly smooth transitions.',
      moodGroupAria: 'Switch ambient light spectrum',
      moodLabel: 'Spectrum',
      tip: 'Move cursor to guide the liquid orb · Click to ripple and cycle spectra',
    },
    mood: {
      aurora: { label: 'Aurora', name: 'Aurora · Polar Drift' },
      solstice: { label: 'Solstice', name: 'Solstice · Amber Dusk' },
      viridian: { label: 'Viridian', name: 'Viridian · Glacial Jade' },
      titanium: { label: 'Liquid Titanium', name: 'Prism · Liquid Titanium' },
    },
    toast: {
      moodChanged: 'Atmosphere · {name}',
    },
    kinetic: {
      sectionAria: 'Scroll-Driven Manifesto',
      kicker: '01 · SCROLL-DRIVEN MOTION',
      meterLabel: 'SCROLL PROGRESS',
      segments: [
        { text: 'When light gains weight,', accent: false },
        { text: '\ninterfaces begin to breathe.', accent: true },
        { text: '\nBetween every touch, glide, and pause,', accent: false },
        { text: ' rediscover calm, fluid digital craft.', accent: false },
      ],
    },
    spatial: {
      sectionAria: '3D Spatial Layered Glass Stage',
      kicker: '02 · SPATIAL DEPTH',
      title: 'Liquid glass, lifted off the plane.',
      desc: 'Four translucent glass planes float along a true Z-axis. Move your pointer for specular glare and depth parallax, or toggle Exploded View below to separate every layer.',
      layer0: 'L0 · DEPTH Z -50',
      layer1: 'L1 · GLASS Z +28',
      layer2: 'L2 · OPTICS Z +106',
      layer3: 'L3 · HUD Z +168',
      winTitle: 'LUMA SPATIAL CANVAS',
      tile1Cap: 'OPTICAL REFRACTION',
      tile2Cap: 'Z-AXIS LAYERS',
      hudLeft: 'SPATIAL MODE',
      hudRight: 'LIQUID GLASS',
      controlAria: 'Switch 3D spatial view mode',
      modeFlat: 'Flat View',
      modeTilt: 'Spatial Tilt',
      modeExplode: 'Exploded',
    },
    theater: {
      sectionAria: 'Liquid Glass Light Theater',
      kicker: '03 · FLUID TRANSITIONS',
      title: 'Four light fields. Seamless as silk.',
      desc: 'Step from deep space black into pure ceramic white. Switch effortlessly across four touchable live visual fields below, and sweep your pointer across the canvas to interact.',
      tablistAria: 'Switch light theater scene',
      tabs: {
        aurora: 'Aurora',
        magnetic: 'Magnetic',
        ripples: 'Acoustic',
        prism: 'Prism',
      },
      pauseAria: 'Pause autoplay',
      playAria: 'Resume autoplay',
      scenes: [
        {
          id: 'aurora',
          tag: 'EXPERIENCE 01 · AURORA',
          title: 'Silk Aurora Field',
          desc: 'Layered soft-focus ribbons drift like upper-atmosphere aurora. Sweep your pointer across the curtain for near-frictionless fluid motion.',
        },
        {
          id: 'magnetic',
          tag: 'EXPERIENCE 02 · MAGNETIC',
          title: 'Magnetic Field Grid',
          desc: 'A precision matrix of luminous needles waits in stillness; wherever your cursor glides, the field deflects in a glowing wave.',
        },
        {
          id: 'ripples',
          tag: 'EXPERIENCE 03 · ACOUSTIC',
          title: 'Spatial Acoustic Rings',
          desc: 'Concentric perspective rings breathe across layered depth frequencies, shifting into smooth stereo parallax with your pointer.',
        },
        {
          id: 'prism',
          tag: 'EXPERIENCE 04 · PRISM',
          title: 'Liquid Glass Prism',
          desc: 'Frosted optical slats disperse pure white light into a soft spectral curtain, refracting dynamically with the angle of your pointer.',
        },
      ],
    },
    toys: {
      sectionAria: 'Tactile Micro-Interaction Playground',
      kicker: '04 · TACTILE PLAYGROUND',
      title: 'Physics and light, under your fingertips.',
      desc: 'Four micro-interaction studies crafted purely for tactile delight—drag, tap, and glide to feel responsive spring damping and optical refraction.',
      spring: {
        eyebrow: 'SPRING PHYSICS',
        title: "Hooke's Law Spring Puck",
        desc: 'Pull the liquid puck in any direction and release to experience authentic damped harmonic recoil.',
        puck: 'DRAG',
      },
      breathe: {
        eyebrow: 'MINDFULNESS MOTION',
        title: 'Aurora Breathing Petals',
        desc: 'Translucent aurora petals bloom in a calm cadence. Tap the canvas to toggle tempo.',
        stageAria: 'Click to toggle breathing tempo',
        slow: 'Deep Breath · 8s cycle (tap to switch)',
        fast: 'Light Cadence · 4s cycle (tap to switch)',
      },
      loupe: {
        eyebrow: 'OPTICAL LOUPE',
        title: 'Live Optical Glass Loupe',
        desc: 'Sweep your pointer across the dark dot matrix as the glass loupe brightens and refracts every trace of light.',
        pattern: 'LIQUID GLASS',
      },
      palette: {
        eyebrow: 'GLOBAL ATMOSPHERE',
        title: 'Four Ambient Spectra',
        desc: 'Tap any ringed orb to smoothly tint the hero sphere, breathing petals, and light theater in unison.',
        groupAria: 'Switch global atmosphere spectrum',
      },
    },
    closing: {
      sectionAria: 'Closing Epilogue',
      title: 'Great interfaces never shout. You know the moment you touch them.',
      desc: 'LUMA Spatial — A pure native web study in liquid glass and spatial motion.',
      backTop: 'Back to Liquid Orb ↑',
      revisitSpatial: 'Revisit 3D Spatial Layers',
      copyright: '© 2026 LUMA SPATIAL EXPERIENCE',
      credit: 'APPLE-INSPIRED LIQUID GLASS & MOTION STUDY',
    },
  },
};

function normalizeLang(raw) {
  if (typeof raw !== 'string') return null;
  const low = raw.trim().toLowerCase();
  return SUPPORTED_LANGS.includes(low) ? low : null;
}

function safeGetStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key, val) {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

function detectInitialLang() {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = normalizeLang(params.get('lang'));
    if (urlLang) {
      safeSetStorage(STORAGE_KEY, urlLang);
      return urlLang;
    }
  } catch {
    // Ignore malformed URL query
  }

  const stored = normalizeLang(safeGetStorage(STORAGE_KEY));
  if (stored) return stored;

  const browserLang = String(navigator.language || navigator.userLanguage || 'en').toLowerCase();
  return browserLang.startsWith('zh') ? 'zh' : 'en';
}

let currentLang = detectInitialLang();
const listeners = new Set();

function resolvePath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function getLang() {
  return currentLang;
}

export function getDict(lang = currentLang) {
  return DICT[lang] || DICT.en;
}

export function t(key, vars = null, lang = currentLang) {
  let value = resolvePath(getDict(lang), key);
  if (value === undefined) value = resolvePath(DICT.en, key);
  if (typeof value !== 'string') return value ?? '';
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

export function applyDomTranslations(lang = currentLang) {
  const html = document.documentElement;
  html.lang = lang === 'en' ? 'en' : 'zh-CN';
  html.dataset.lang = lang;

  const titleText = t('meta.title', null, lang);
  if (titleText) document.title = titleText;

  const descMeta = document.querySelector('meta[name="description"]');
  const descText = t('meta.description', null, lang);
  if (descMeta && descText) descMeta.setAttribute('content', descText);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    const val = t(key, null, lang);
    if (typeof val === 'string') el.textContent = val;
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    const val = t(key, null, lang);
    if (typeof val === 'string') el.innerHTML = val;
  });

  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const pairs = el.dataset.i18nAttr.split(',');
    pairs.forEach((pair) => {
      const idx = pair.indexOf(':');
      if (idx <= 0) return;
      const attr = pair.slice(0, idx).trim();
      const key = pair.slice(idx + 1).trim();
      const val = t(key, null, lang);
      if (attr && typeof val === 'string') el.setAttribute(attr, val);
    });
  });

  const toggleBtn = document.getElementById('lang-toggle');
  if (toggleBtn) {
    const label = t('nav.toggleText', null, lang);
    const aria = t('nav.toggleAria', null, lang);
    toggleBtn.textContent = label;
    toggleBtn.setAttribute('aria-label', aria);
    toggleBtn.setAttribute('title', aria);
  }
}

export function setLang(nextLang) {
  const normalized = normalizeLang(nextLang);
  if (!normalized) return currentLang;

  const changed = normalized !== currentLang;
  currentLang = normalized;
  safeSetStorage(STORAGE_KEY, currentLang);
  applyDomTranslations(currentLang);

  if (changed) {
    listeners.forEach((cb) => {
      try {
        cb(currentLang);
      } catch {
        // Isolate subscriber errors
      }
    });
    window.dispatchEvent(new CustomEvent('luma:langchange', { detail: { lang: currentLang } }));
  }

  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === 'zh' ? 'en' : 'zh');
}

export function onLangChange(cb) {
  if (typeof cb !== 'function') return () => {};
  listeners.add(cb);
  return () => listeners.delete(cb);
}

let initialized = false;
export function initI18n() {
  applyDomTranslations(currentLang);

  if (!initialized) {
    initialized = true;
    const toggleBtn = document.getElementById('lang-toggle');
    toggleBtn?.addEventListener('click', () => {
      toggleLang();
    });
  }

  return currentLang;
}

// Sync <html> lang attributes as soon as the module loads to minimize FOUC
if (typeof document !== 'undefined') {
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
  document.documentElement.dataset.lang = currentLang;
}
