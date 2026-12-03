/**
 * SOLA · 素境 — 跨站统一国际化引擎 (i18n)
 * 协议优先级：?lang=en|zh -> localStorage('archive-lang') -> navigator.language（非 zh 默认 en）
 */

const STORAGE_KEY = 'archive-lang';

export const DICTIONARY = {
  zh: {
    meta: {
      title: 'SOLA · 素境 — 概念数字展厅',
      description:
        'SOLA · 素境 — 现代建筑极简主义概念数字展厅。在器物正式亮相前，先将光影、材质与克制的交互秩序安放于此。',
    },
    langToggle: {
      label: 'EN',
      aria: 'Switch to English',
      toast: '语言已切换 · 简体中文',
    },
    nav: {
      brandAria: 'SOLA 素境 首页',
      brandSub: '素境展厅',
      aria: '主导航',
      principles: '审美基准',
      materials: '材质实验室',
      lightSpace: '昼夜光影',
      chapters: '概念展廊',
      invitation: '静候启幕',
      themeAria: '切换昼夜双高定配色主题',
    },
    theme: {
      alabasterToggle: '温石昼境',
      obsidianToggle: '曜石夜境',
      heroToObsidian: '体验曜石夜境',
      heroToAlabaster: '切换温石昼境',
      footerAlabaster: '当前光境 · 温石宣纸',
      footerObsidian: '当前光境 · 曜石微光',
      toastAlabaster: '已切换至 · 温石宣纸（浅色建筑）',
      toastObsidian: '已切换至 · 曜石微光（深色展厅）',
    },
    cursor: {
      enter: '步入',
      shift: '切换',
      select: '选择',
      view: '查阅',
      join: '预约',
    },
    hero: {
      sectionAria: '展厅序幕',
      eyebrow: '00 / 概念数字展厅 — EST. 2026',
      headlineLine: '静候器物落成',
      headlineSub: 'Form Follows Quiet.',
      desc: '在第一件实体作品正式发布之前，我们先将光、材质与克制的交互秩序安放于此。以建筑的留白与精密的触感，构建一处随时可承接未来产品的高级数字展厅。',
      ctaPrimary: '步入材质展厅',
      telemetryAria: '实时光场参数',
      telemetryTitle: '光学力场',
      telemetryStatus: '实时 · 60FPS',
      axisX: '横轴 X',
      axisY: '纵轴 Y',
      luminance: '环境照度',
      telemetryHint: '移动指针牵引柔和光场丝线，点击空白画布可激发克制的光学涟漪。',
      footerNote: '建筑极简主义 · 昼夜双高定色系',
      scrollCue: '向下探索',
    },
    principles: {
      sectionAria: '设计哲学与审美基准',
      p1Num: '01 / 比例秩序',
      p1Title: '慷慨的留白秩序',
      p1Desc: '拒绝信息堆砌。以瑞士建筑网格与 1px 极细分割线建立呼吸感，让每一个视觉焦点自然浮现。',
      p2Num: '02 / 色彩哲学',
      p2Title: '温润与深邃并行',
      p2Desc: '以暖调宣纸石膏与微温曜石黑取代刺眼纯白与死黑，辅以低饱和拉丝暖铜，呈现普适耐看的高级感。',
      p3Num: '03 / 物理触感',
      p3Title: '克制的物理反馈',
      p3Desc: '从磁吸阻尼、追光漫反射到昼夜对比视窗，所有动效皆遵循物理惯性，愉悦而不打扰阅读。',
      p4Num: '04 / 预留承接',
      p4Title: '为未来器物留位',
      p4Desc: '零依赖纯净模块化架构。当您的真实产品诞生之时，只需替换图文素材即可即刻作为品牌官网上线。',
    },
    lab: {
      sectionAria: '材质与光感实验室',
      eyebrow: '01 / 材质与光感实验室',
      titleHtml: '材质实验室 <em>Tactile Study</em>',
      lead: '切换三种核心实体材质，微调入射光感曝光，并可点击下方色块直接采集对应的高定色值。',
      listAria: '材质选择',
      plasterAlt: '温石与哑光石膏建筑静物',
      titaniumAlt: '拉丝钛金属与香槟氧化铝精密声学静物',
      glassAlt: '长虹磨砂琉璃光学折射静物',
      plasterName: '温石石膏',
      plasterSub: 'TRAVERTINE',
      plasterDesc: '柔和的漫反射表面与自然微孔肌理，在午后斜光中呈现静谧温润的建筑雕塑感。',
      plasterTag: '哑光 · 3200K',
      titaniumName: '拉丝钛金',
      titaniumSub: 'TITANIUM',
      titaniumDesc: 'CNC 精密切削配合微米级金属拉丝，冷峻理性中透出一丝香槟暖金的温厚光泽。',
      titaniumTag: '金属 · 4600K',
      glassName: '长虹琉璃',
      glassSub: 'FLUTED GLASS',
      glassDesc: '有序棱镜将直白的光线打散为柔焦光带，创造朦胧通透、富有层次的空间边界。',
      glassTag: '折射 · IOR 1.52',
      exposureLabel: '环境入射光感调节（Exposure）',
      paletteLabel: '材质提取色板',
      paletteHint: '点击复制 HEX',
      swatchTitle: '点击复制 {label} ({hex})',
      swatchCopied: '已复制高定色值 {hex} · {label}',
    },
    lightSpace: {
      sectionAria: '昼夜光影建筑对比',
      eyebrow: '02 / 光影与时间连续体',
      titleHtml: '同一空间，两种光境 <em>Day to Dusk</em>',
      lead: '按住并左右拖动分割手柄，感受清晨自然天光与暮色低照度暖光在同一建筑体量上的情绪转换。',
      presetsAria: '光境快捷视角',
      presetMorning: '晨昼主导 · 09:00',
      presetBalanced: '平衡对比',
      presetEvening: '暮夜主导 · 21:00',
      viewerAria: '左右拖动对比晨昼与暮夜建筑光影',
      nightAlt: '暮色暖光中的素境美术馆空间',
      dayAlt: '晨光斜射的素境美术馆空间',
      badgeLeft: '09:00 · 温石昼光',
      badgeRight: '21:00 · 曜石暮光',
      readout: '晨昼 {day}% / 暮夜 {night}%',
    },
    chapters: {
      sectionAria: '未来产品概念展廊',
      eyebrow: '03 / 概念策展档案 · 敬请期待',
      titleHtml: '概念展廊 <em>Future Editions</em>',
      lead: '四处为未来作品预留的策展单元。悬停体验细腻追光，点击任意展品卡片即可滑出完整策展档案。',
      readDossier: '查阅策展档案',
      vesselAlt: '器物与空间概念展品',
      vesselStatus: '概念定稿',
      vesselTitle: '石膏与洞石的静物秩序',
      vesselExcerpt: '探索生活器物与建筑空间之间的静默关系，以克制几何与天然微孔石材定调首季美学。',
      acousticAlt: '声学与金属概念展品',
      acousticStatus: '声学构想',
      acousticTitle: '精密切削的静默声场',
      acousticExcerpt: '拉丝原色钛金与香槟氧化铝构成极简声学体量，于无形之处释放温润声音张力。',
      opticsAlt: '光学与界面概念展品',
      opticsStatus: '交互原型',
      opticsTitle: '穿过长虹琉璃的柔和边界',
      opticsExcerpt: '从光学焦散与柔焦折射汲取数字界面的呼吸哲学，将质感融入每一次指尖触碰。',
      pavilionAlt: '素境实体展廊空间概念',
      pavilionStatus: '空间筹备',
      pavilionTitle: '随时间呼吸的光影空间',
      pavilionExcerpt: '一座以自然天光为幕布的现代极简展廊，线上线下同构昼夜双境，静待首批作品正式揭幕。',
    },
    drawer: {
      closeAria: '关闭详情抽屉',
      prev: '← 上一章节',
      next: '下一章节 →',
    },
    invitation: {
      sectionAria: '预约启幕通知',
      eyebrow: '04 / 私享启幕预览请柬',
      title: '第一件作品，正在光影中成形。',
      subtitle:
        '留下一枚联络信箱。当「SOLA · 素境」的首件正式作品与完整系列准备就绪时，我们将为您寄出第一封不喧哗的启幕请柬。',
      emailPlaceholder: '输入您的电子邮箱，例如 hello@atelier.com',
      emailAria: '电子邮箱地址',
      submit: '预约启幕',
      invalidEmail: '请输入有效的电子邮箱地址，例如 name@studio.com',
      reservedToast: '预约席位已保留 · {serial}',
      ticketStatus: 'RESERVED · 已登记',
      ticketPrefix: '感谢留步。我们已为 ',
      ticketSuffix: ' 预留首场品鉴席位。此期间您可随时切换页面昼夜光境，预览我们的设计基准。',
      reset: '更换其他信箱登记',
    },
    footer: {
      copyright: '© 2026 SOLA · 素境 DIGITAL ATELIER',
      clock: '本地时间 {time}',
      backToTop: '返回序幕 ↑',
    },
  },

  en: {
    meta: {
      title: 'SOLA Atelier — Architectural Digital Gallery',
      description:
        'SOLA Atelier — An architectural minimalist digital gallery. Before the first object arrives, light, materiality, and restrained interactive order take their place.',
    },
    langToggle: {
      label: '中文',
      aria: '切换至中文',
      toast: 'Language · English',
    },
    nav: {
      brandAria: 'SOLA Atelier Home',
      brandSub: 'ATELIER',
      aria: 'Primary navigation',
      principles: 'Principles',
      materials: 'Materials',
      lightSpace: 'Light & Time',
      chapters: 'Archive',
      invitation: 'Invitation',
      themeAria: 'Switch between Warm Alabaster and Obsidian Quiet themes',
    },
    theme: {
      alabasterToggle: 'Warm Alabaster',
      obsidianToggle: 'Obsidian Quiet',
      heroToObsidian: 'Enter Obsidian Quiet',
      heroToAlabaster: 'Return to Warm Alabaster',
      footerAlabaster: 'THEME · WARM ALABASTER',
      footerObsidian: 'THEME · OBSIDIAN QUIET',
      toastAlabaster: 'Switched to Warm Alabaster (Light Pavilion)',
      toastObsidian: 'Switched to Obsidian Quiet (Dark Gallery)',
    },
    cursor: {
      enter: 'ENTER',
      shift: 'SHIFT',
      select: 'SELECT',
      view: 'VIEW',
      join: 'JOIN',
    },
    hero: {
      sectionAria: 'Gallery Prologue',
      eyebrow: '00 / CONCEPT DIGITAL ATELIER — EST. 2026',
      headlineLine: 'Awaiting the Object',
      headlineSub: 'Form Follows Quiet.',
      desc: 'Before the first physical work is unveiled, we place light, materiality, and restrained interactive order here—shaping an architectural digital pavilion with generous negative space and quiet tactile precision, ready for objects yet to come.',
      ctaPrimary: 'Enter Material Lab',
      telemetryAria: 'Live optical field telemetry',
      telemetryTitle: 'OPTICAL FIELD',
      telemetryStatus: 'LIVE · 60FPS',
      axisX: 'AXIS X',
      axisY: 'AXIS Y',
      luminance: 'LUMINANCE',
      telemetryHint:
        'Move the pointer to bend the luminous ribbons; click open space to release a quiet optical ripple.',
      footerNote: 'ARCHITECTURAL MINIMALISM · DUAL ATELIER PALETTE',
      scrollCue: 'SCROLL TO EXPLORE',
    },
    principles: {
      sectionAria: 'Design Philosophy and Aesthetic Principles',
      p1Num: '01 / PROPORTION',
      p1Title: 'Generous Negative Space',
      p1Desc:
        'Refusing visual clutter. Swiss architectural grids and 1px hairline divisions establish room to breathe, letting each focal point emerge naturally.',
      p2Num: '02 / PALETTE',
      p2Title: 'Warmth Meets Depth',
      p2Desc:
        'Warm alabaster plaster and tempered obsidian replace harsh white and sterile black, accented with brushed bronze for enduring visual calm.',
      p3Num: '03 / TACTILITY',
      p3Title: 'Restrained Physicality',
      p3Desc:
        'From magnetic damping and subtle spotlighting to the day-to-dusk comparator, every motion obeys physical inertia—tactile yet never intrusive.',
      p4Num: '04 / READINESS',
      p4Title: 'Built for Future Objects',
      p4Desc:
        'A zero-dependency modular architecture. When your physical product is ready, simply swap assets and copy to launch as a flagship brand site.',
    },
    lab: {
      sectionAria: 'Material and Light Lab',
      eyebrow: '01 / MATERIAL & LIGHT LAB',
      titleHtml: 'Material Lab <em>Tactile Study</em>',
      lead: 'Switch between three signature materials, fine-tune incident exposure, and click any swatch below to copy its curated hex value.',
      listAria: 'Material selection',
      plasterAlt: 'Architectural still life of warm travertine and matte plaster',
      titaniumAlt: 'Precision acoustic still life in brushed titanium and champagne anodized aluminum',
      glassAlt: 'Optical refraction still life with fluted frosted architectural glass',
      plasterName: 'Travertine Plaster',
      plasterSub: 'MINERAL',
      plasterDesc:
        'Soft diffuse surfaces and natural micro-porous grain lend quiet architectural sculpture under raking afternoon light.',
      plasterTag: 'MATTE · 3200K',
      titaniumName: 'Brushed Titanium',
      titaniumSub: 'GRADE 5',
      titaniumDesc:
        'CNC-machined precision finished with micron-scale linear brushing—cool rationality warmed by a muted champagne sheen.',
      titaniumTag: 'METAL · 4600K',
      glassName: 'Fluted Glass',
      glassSub: 'OPTICAL',
      glassDesc:
        'Ordered vertical prisms diffuse direct light into soft luminous bands, shaping hazy, layered spatial boundaries.',
      glassTag: 'REFRACT · IOR 1.52',
      exposureLabel: 'Ambient Incident Exposure',
      paletteLabel: 'Extracted Material Palette',
      paletteHint: 'CLICK TO COPY HEX',
      swatchTitle: 'Click to copy {label} ({hex})',
      swatchCopied: 'Copied curated swatch {hex} · {label}',
    },
    lightSpace: {
      sectionAria: 'Day and Dusk Architectural Light Comparison',
      eyebrow: '02 / LIGHT & TIME CONTINUUM',
      titleHtml: 'One Space, Two Atmospheres <em>Day to Dusk</em>',
      lead: 'Drag the divider horizontally to experience how morning daylight and low-glare evening warmth transform the same architectural volume.',
      presetsAria: 'Lighting balance presets',
      presetMorning: 'Morning · 09:00',
      presetBalanced: 'Balanced',
      presetEvening: 'Evening · 21:00',
      viewerAria: 'Drag left or right to compare morning daylight and evening architectural lighting',
      nightAlt: 'SOLA pavilion gallery bathed in warm evening architectural lighting',
      dayAlt: 'SOLA pavilion gallery illuminated by raking morning daylight',
      badgeLeft: '09:00 · WARM ALABASTER',
      badgeRight: '21:00 · OBSIDIAN DUSK',
      readout: 'DAYLIGHT {day}% / DUSK {night}%',
    },
    chapters: {
      sectionAria: 'Future Product Concept Archive',
      eyebrow: '03 / CURATED ARCHIVE · COMING SOON',
      titleHtml: 'Curated Archive <em>Future Editions</em>',
      lead: 'Four curatorial cells reserved for upcoming works. Hover to sense the subtle surface spotlight, or open any card to inspect its full dossier.',
      readDossier: 'Read Dossier',
      vesselAlt: 'Vessel and space architectural concept study',
      vesselStatus: 'CONCEPT LOCKED',
      vesselTitle: 'Stillness in Plaster & Travertine',
      vesselExcerpt:
        'Exploring the quiet dialogue between domestic objects and architectural space through restrained geometry and porous natural stone.',
      acousticAlt: 'Acoustic monolith titanium concept study',
      acousticStatus: 'ACOUSTIC STUDY',
      acousticTitle: 'Precision-Milled Silent Acoustics',
      acousticExcerpt:
        'Raw brushed titanium and champagne anodized aluminum form a monolithic acoustic body that releases warm presence from visual stillness.',
      opticsAlt: 'Optical refraction and soft interface concept study',
      opticsStatus: 'INTERACTION PROTOTYPE',
      opticsTitle: 'Soft Boundaries Through Fluted Glass',
      opticsExcerpt:
        'Translating optical caustics and soft-focus refraction into digital breathing room—infusing tactile depth into every gesture.',
      pavilionAlt: 'SOLA physical pavilion architectural concept',
      pavilionStatus: 'SPATIAL PREP',
      pavilionTitle: 'A Space That Breathes With Light',
      pavilionExcerpt:
        'A minimalist gallery framed by natural daylight, uniting physical architecture and digital twin atmospheres while awaiting the inaugural editions.',
    },
    drawer: {
      closeAria: 'Close curatorial dossier',
      prev: '← Previous',
      next: 'Next →',
    },
    invitation: {
      sectionAria: 'Private Preview Invitation',
      eyebrow: '04 / PRIVATE PREVIEW INVITATION',
      title: 'The first object is taking shape in light.',
      subtitle:
        'Leave an email address. When the inaugural SOLA edition and complete collection are ready, we will send a single, unhurried private preview invitation.',
      emailPlaceholder: 'Enter your email, e.g. hello@atelier.com',
      emailAria: 'Email address',
      submit: 'Request Invite',
      invalidEmail: 'Please enter a valid email address, e.g. name@studio.com',
      reservedToast: 'Preview seat reserved · {serial}',
      ticketStatus: 'RESERVED · CONFIRMED',
      ticketPrefix: 'Thank you for pausing here. We have reserved a private preview seat for ',
      ticketSuffix:
        '. Until the opening, feel free to explore both day and dusk atmospheres across the pavilion.',
      reset: 'Register another email',
    },
    footer: {
      copyright: '© 2026 SOLA DIGITAL ATELIER',
      clock: 'LOCAL {time}',
      backToTop: 'Back to Top ↑',
    },
  },
};

const listeners = new Set();
let currentLang = 'en';

function normalizeLang(value) {
  if (!value || typeof value !== 'string') return null;
  const lower = value.trim().toLowerCase();
  if (lower === 'zh' || lower === 'en') return lower;
  return null;
}

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // 隐私模式或存储受限时静默忽略
  }
}

export function detectLanguage() {
  // 1. URL 参数 ?lang=en|zh（不区分大小写）
  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = normalizeLang(params.get('lang'));
    if (urlLang) {
      writeStorage(STORAGE_KEY, urlLang);
      return urlLang;
    }
  } catch {
    // 忽略异常 URL
  }

  // 2. localStorage('archive-lang')
  const stored = normalizeLang(readStorage(STORAGE_KEY));
  if (stored) {
    return stored;
  }

  // 3. 浏览器语言：仅以 zh 开头时为 zh，其余默认 en
  const navLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
  return navLang.startsWith('zh') ? 'zh' : 'en';
}

export function getLang() {
  return currentLang;
}

export function t(path, params = null, lang = currentLang) {
  const dict = DICTIONARY[lang] || DICTIONARY.en;
  const parts = path.split('.');
  let val = dict;
  for (const part of parts) {
    if (val && Object.prototype.hasOwnProperty.call(val, part)) {
      val = val[part];
    } else {
      val = undefined;
      break;
    }
  }
  if (typeof val !== 'string') return path;
  if (!params) return val;
  return val.replace(/\{(\w+)\}/g, (_, key) => (params[key] !== undefined ? String(params[key]) : `{${key}}`));
}

function applyStaticDom(lang) {
  const html = document.documentElement;
  html.lang = lang === 'en' ? 'en' : 'zh-CN';
  html.dataset.lang = lang;

  document.title = t('meta.title', null, lang);
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) {
    descMeta.setAttribute('content', t('meta.description', null, lang));
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key, null, lang);
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (key) el.innerHTML = t(key, null, lang);
  });

  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const spec = el.getAttribute('data-i18n-attr');
    if (!spec) return;
    spec.split(';').forEach((pair) => {
      const idx = pair.indexOf(':');
      if (idx === -1) return;
      const attr = pair.slice(0, idx).trim();
      const key = pair.slice(idx + 1).trim();
      if (attr && key) {
        el.setAttribute(attr, t(key, null, lang));
      }
    });
  });

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    const label = t('langToggle.label', null, lang);
    const aria = t('langToggle.aria', null, lang);
    langBtn.textContent = label;
    langBtn.setAttribute('aria-label', aria);
    langBtn.setAttribute('title', aria);
  }
}

export function setLang(lang, { silent = false } = {}) {
  const next = normalizeLang(lang) || 'en';
  currentLang = next;
  writeStorage(STORAGE_KEY, next);
  applyStaticDom(next);

  listeners.forEach((fn) => {
    try {
      fn(next, { silent });
    } catch {
      // 单回调异常不中断其余渲染
    }
  });

  window.dispatchEvent(new CustomEvent('sola:langchange', { detail: { lang: next, silent } }));
  return next;
}

export function toggleLang() {
  return setLang(currentLang === 'zh' ? 'en' : 'zh', { silent: false });
}

export function onLangChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function initI18n({ onToggle } = {}) {
  currentLang = detectLanguage();
  applyStaticDom(currentLang);

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      const next = toggleLang();
      if (typeof onToggle === 'function') {
        onToggle(next);
      }
    });
  }

  return currentLang;
}
