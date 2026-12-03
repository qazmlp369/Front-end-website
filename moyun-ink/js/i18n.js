/**
 * 墨韵 · MÒYÙN — 零依赖自包含中英双语国际化引擎 (i18n)
 * 语言检测优先级：
 *   1) URL 参数 ?lang=en / ?lang=zh（不区分大小写，合法时写入 localStorage['archive-lang']）
 *   2) localStorage.getItem('archive-lang')
 *   3) navigator.language || navigator.userLanguage || 'en'（仅 zh* 为 zh，其余默认 en）
 */

const STORAGE_KEY = 'archive-lang';
const SUPPORTED_LANGS = ['zh', 'en'];

const DICT = {
  zh: {
    meta: {
      title: '墨韵 · MÒYÙN — 当代宣纸水墨交互诗境',
      description:
        '墨韵 MÒYÙN — 当代新中式宣纸水墨交互美学体验站。生宣水墨晕染、四季山水长卷、数字朱砂篆刻工坊、动态竹骨折扇与五声古琴丝弦。',
    },
    nav: {
      homeAria: '墨韵首页',
      brandMain: '墨韵',
      brandSub: 'MÒYÙN GALLERY',
      menuAria: '诗境章节',
      ink: '挥毫初境',
      seasons: '四季长卷',
      seal: '朱砂篆刻',
      fan: '竹骨折扇',
      guqin: '抚琴听泉',
      modeAria: '切换生宣素昼与松烟夜墨',
    },
    mode: {
      btnPaper: '昼 · 生宣纸',
      btnNight: '夜 · 松烟墨',
      footerPaper: '生宣素昼境',
      footerNight: '松烟夜墨境',
      toastPaper: '已切换至 · 生宣素昼境',
      toastNight: '已切换至 · 松烟夜墨境',
    },
    hero: {
      sectionAria: '生宣水墨晕染首屏',
      titleHtml: '一纸素宣，<br />落墨成境。',
      subtitle:
        '在留白与浓淡之间，把东方的纸墨韵味化作指尖可触的丝滑交互。移动指针即可在生宣上行笔晕染，轻点画面可滴落墨珠。',
      ctaSeasons: '展卷观四季 →',
      ctaSeal: '刻一枚专属闲章',
      verticalLine1: '墨分五色 留白见山河',
      verticalLine2: '缓行浓墨晕 疾掠飞白生',
      pigmentAria: '选择国画墨色',
      pigmentLabel: '研墨选色',
      pigmentPine: '松烟',
      pigmentCeladon: '青黛',
      pigmentIndigo: '石青',
      pigmentCinnabar: '朱砂',
      hint: '滑动挥毫 · 点击滴墨',
      clearBtn: '拭纸留白',
      toastPigment: '已研新墨 · {name}',
      toastClear: '宣纸已拭净，请随心落笔',
    },
    seasons: {
      sectionAria: '四季气韵水墨长卷',
      titleHtml: '四季山水长卷 <span class="section-title__en">Seasonal Wash</span>',
      desc: '五层淡墨远山随鼠标产生景深视差。切换春夏秋冬四枚节气印，感受天光山色与烟雨、流萤、红叶、轻雪的丝滑晕染流转。',
      tabsAria: '切换四季水墨意境',
      springTab: '烟雨青黛',
      summerTab: '荷风石绿',
      autumnTab: '霜林赭金',
      winterTab: '踏雪松烟',
      springTitle: '春 · 烟雨青黛',
      springLine: '杏花微雨润远岫，一纸青黛入江南。',
      summerTitle: '夏 · 荷风石绿',
      summerLine: '翠微深处闻蝉噪，萤火轻点半池烟。',
      autumnTitle: '秋 · 霜林赭金',
      autumnLine: '万山渐染霜林醉，孤鸿掠过夕阳迟。',
      winterTitle: '冬 · 踏雪松烟',
      winterLine: '千山墨色凝寒雪，独留素白照清心。',
    },
    seal: {
      sectionAria: '数字朱砂篆刻闲章工坊',
      titleHtml: '数字篆刻闲章 <span class="section-title__en">Seal Carving</span>',
      desc: '键入 1 至 4 个汉字即时成印，可切换朱文/白文与方圆印式。轻点右侧宣纸画笺任意处即可亲手落印，亦支持导出透明 PNG 个人电子章。',
      inputLabel: '刻字内容（1~4 字或字母缩写）',
      inputPlaceholder: '输入 1-4 字',
      chip1: '素心',
      chip1Title: '刻制「素心」印章',
      chip2: '清欢',
      chip2Title: '刻制「清欢」印章',
      chip3: '云游',
      chip3Title: '刻制「云游」印章',
      chip4: '清风徐来',
      chip4Title: '刻制「清风徐来」印章',
      chip5: '墨韵',
      chip5Title: '刻制「墨韵」印章',
      carveLabel: '刀法印色',
      carveYang: '朱文 · 阳刻',
      carveYin: '白文 · 阴刻',
      shapeLabel: '印面形制',
      shapeSquare: '方印',
      shapeOval: '椭圆闲章',
      weatherLabel: '金石残边肌理',
      stampCenter: '蘸泥落印',
      exportPng: '导出高清 PNG 印章',
      sheetTitle: '宣纸落款试印笺 · 点击纸面任意处盖章',
      stampCount: '已落印 {count} 枚',
      clearSheet: '重展新笺',
      paperTitle: '点击宣纸任意位置盖下你的专属朱砂印章',
      poemHtml: '山中何所有<br />岭上多白云',
      cue: '点击此处空白宣纸，盖下您的朱砂闲章',
      imprintAlt: '朱砂印章：{text}',
      toastStamp: '朱砂落印 · 「{text}」',
      toastExport: '已导出「{text}」512px 高清透明印章 PNG',
      toastClear: '已重展素笺',
    },
    fan: {
      sectionAria: '动态竹骨折扇开合诗笺',
      titleHtml: '竹骨折扇诗笺 <span class="section-title__en">Folding Fan</span>',
      desc: '十一根竹骨随指尖阻尼徐徐展合。拖动开合滑块感受折扇收放自如的韵律，点击下方画题可观赏合扇换境动画。',
      apertureLabel: '开合度',
      foldBtn: '合扇收拢',
      unfoldBtn: '徐徐展扇',
      artCloud: '云山清远',
      artBamboo: '竹影清风',
      artRiver: '寒江独钓',
      captionCloud: '题扇 · 「云深不知处，清风自来」',
      captionBamboo: '题扇 · 「竹影扫阶尘不动，清风徐来」',
      captionRiver: '题扇 · 「孤舟蓑笠翁，独钓寒江雪」',
      toastSwitch: '折扇换境 · 「{name}」',
    },
    guqin: {
      sectionAria: '抚琴听泉五声丝弦',
      titleHtml: '抚琴听泉 <span class="section-title__en">Five-Tone Strings</span>',
      desc: '五根素弦分司宫、商、角、徵、羽。无需按住，指针轻轻拂过琴弦即可引发真实弹性弦振与空灵五声古琴泛音。',
      idleDisplay: '轻拂下方丝弦 · 听五声清音',
      demoBtn: '♪ 自动抚一曲 · 清风引',
      strings: [
        { display: '一弦 · 宫', canvasLabel: '宫' },
        { display: '二弦 · 商', canvasLabel: '商' },
        { display: '三弦 · 角', canvasLabel: '角' },
        { display: '四弦 · 徵', canvasLabel: '徵' },
        { display: '五弦 · 羽', canvasLabel: '羽' },
      ],
    },
    footer: {
      copyright: '© 2026 墨韵 · MÒYÙN DIGITAL INK GALLERY',
      backTop: '收卷 · 返初 ↑',
    },
  },
  en: {
    meta: {
      title: 'MÒYÙN — Contemporary Ink & Xuan Paper Interactive Gallery',
      description:
        'MÒYÙN — A contemporary Eastern ink & Xuan paper interactive gallery featuring reactive ink wash, a four-seasons parallax scroll, digital cinnabar seal carving, a kinetic bamboo folding fan, and pentatonic guqin strings.',
    },
    nav: {
      homeAria: 'MÒYÙN Gallery Home',
      brandMain: 'MÒYÙN',
      brandSub: 'INK GALLERY',
      menuAria: 'Gallery chapters',
      ink: 'Ink Wash',
      seasons: 'Seasons',
      seal: 'Seal Studio',
      fan: 'Folding Fan',
      guqin: 'Guqin',
      modeAria: 'Toggle Day Xuan Paper and Night Pine Soot mode',
    },
    mode: {
      btnPaper: 'Day · Xuan Paper',
      btnNight: 'Night · Pine Soot',
      footerPaper: 'Day · Xuan Paper Mode',
      footerNight: 'Night · Pine Soot Mode',
      toastPaper: 'Switched to Day · Xuan Paper',
      toastNight: 'Switched to Night · Pine Soot',
    },
    hero: {
      sectionAria: 'Interactive Xuan Paper Ink Wash Canvas',
      titleHtml: 'A Sheet of Xuan,<br />A World in Ink.',
      subtitle:
        'Between negative space and tonal depth, Eastern ink painting awakens beneath your cursor. Glide across raw Xuan paper to brush fluid strokes, or click anywhere to let ink bloom.',
      ctaSeasons: 'Unroll the Seasons →',
      ctaSeal: 'Carve a Personal Seal',
      verticalLine1: 'Five tones of ink reveal mountains within empty space.',
      verticalLine2: 'Move slowly for rich bloom; sweep swiftly for dry flying-white.',
      pigmentAria: 'Choose traditional mineral ink pigment',
      pigmentLabel: 'Ink Pigment',
      pigmentPine: 'Pine Soot',
      pigmentCeladon: 'Celadon',
      pigmentIndigo: 'Azurite',
      pigmentCinnabar: 'Cinnabar',
      hint: 'Glide to brush · Click to drop ink',
      clearBtn: 'Clear Paper',
      toastPigment: 'Ink ground · {name}',
      toastClear: 'Paper cleared — brush freely',
    },
    seasons: {
      sectionAria: 'Four Seasons Parallax Ink Scroll',
      titleHtml: 'Four Seasons Scroll <span class="section-title__en">Shanshui</span>',
      desc: 'Five layered washes of distant peaks respond to your pointer with subtle depth parallax. Switch across the four seasonal seals as sky, mist, fireflies, maple leaves, and drifting snow transition seamlessly.',
      tabsAria: 'Switch seasonal ink atmosphere',
      springTab: 'Spring · Mist',
      summerTab: 'Summer · Lotus',
      autumnTab: 'Autumn · Maple',
      winterTab: 'Winter · Snow',
      springTitle: 'Spring · Celadon Mist',
      springLine: 'Apricot-blossom rain softens distant peaks, washing Jiangnan in celadon.',
      summerTitle: 'Summer · Malachite Breeze',
      summerLine: 'Cicadas echo deep in emerald hills; fireflies spark across misty water.',
      autumnTitle: 'Autumn · Ochre Maple',
      autumnLine: 'Frost-dyed hills glow warm in ochre as a lone wild goose crosses dusk.',
      winterTitle: 'Winter · Pine Soot & Snow',
      winterLine: 'A thousand ink ridges hold the hush of snow, leaving pure white for a quiet mind.',
    },
    seal: {
      sectionAria: 'Digital Cinnabar Seal Carving Studio',
      titleHtml: 'Cinnabar Seal Studio <span class="section-title__en">Zhuanke</span>',
      desc: 'Enter 1–4 Chinese characters or Latin initials to carve a bespoke seal in real time. Switch relief or intaglio styles, stamp anywhere on the Xuan sheet, or export a transparent 512px PNG.',
      inputLabel: 'Inscription (1–4 Hanzi or Initials)',
      inputPlaceholder: '1–4 chars or initials',
      chip1: 'Pure Heart',
      chip1Title: 'Carve classic Chinese seal: Pure Heart',
      chip2: 'Quiet Joy',
      chip2Title: 'Carve classic Chinese seal: Quiet Joy',
      chip3: 'Cloud Drift',
      chip3Title: 'Carve classic Chinese seal: Cloud Drift',
      chip4: 'Gentle Breeze',
      chip4Title: 'Carve classic Chinese seal: Gentle Breeze',
      chip5: 'M·Y (Initials)',
      chip5Title: 'Carve monogram initials: M·Y',
      carveLabel: 'Carving Style',
      carveYang: 'Relief · Red',
      carveYin: 'Intaglio · White',
      shapeLabel: 'Seal Shape',
      shapeSquare: 'Square',
      shapeOval: 'Oval',
      weatherLabel: 'Stone Weathering',
      stampCenter: 'Stamp on Sheet',
      exportPng: 'Export 512px PNG',
      sheetTitle: 'Xuan Paper Sheet · Click anywhere to stamp',
      stampCount: '{count} {unit}',
      clearSheet: 'Fresh Sheet',
      paperTitle: 'Click anywhere on the Xuan paper to stamp your cinnabar seal',
      poemHtml: 'What dwells within the mountain?<br />Only white clouds along the ridge.',
      cue: 'Click anywhere on this blank Xuan sheet to press your cinnabar seal',
      imprintAlt: 'Cinnabar seal: {text}',
      toastStamp: 'Seal stamped · "{text}"',
      toastExport: 'Exported "{text}" as 512px transparent PNG',
      toastClear: 'Fresh Xuan sheet unrolled',
    },
    fan: {
      sectionAria: 'Kinetic Bamboo Folding Fan',
      titleHtml: 'Bamboo Folding Fan <span class="section-title__en">Zheshan</span>',
      desc: 'Eleven bamboo ribs unfold with silky damping. Drag the aperture slider to feel the fan breathe, or switch motifs below to watch it fold and reopen into a new poetic scene.',
      apertureLabel: 'Aperture',
      foldBtn: 'Fold Fan',
      unfoldBtn: 'Unfold Fan',
      artCloud: 'Clouded Peaks',
      artBamboo: 'Bamboo Breeze',
      artRiver: 'Winter River',
      captionCloud: 'Inscription · "Lost deep within the clouds, where a clear breeze arrives of its own."',
      captionBamboo: 'Inscription · "Bamboo shadows sweep the steps yet stir no dust; a cool breeze lingers."',
      captionRiver: 'Inscription · "In a lone boat with straw cloak and hat, angling alone on the wintry river."',
      toastSwitch: 'Fan motif · "{name}"',
    },
    guqin: {
      sectionAria: 'Pentatonic Guqin Strings',
      titleHtml: 'Listening to the Spring <span class="section-title__en">Pentatonic Guqin</span>',
      desc: 'Five silk strings tuned to the classical pentatonic scale — Gong, Shang, Jue, Zhi, and Yu. Simply glide across or tap any string to awaken damped vibration and airy guqin harmonics.',
      idleDisplay: 'Glide across the silk strings · Hear the five tones',
      demoBtn: '♪ Play Prelude · Clear Breeze',
      strings: [
        { display: 'String I · Gong', canvasLabel: 'Gong · C' },
        { display: 'String II · Shang', canvasLabel: 'Shang · D' },
        { display: 'String III · Jue', canvasLabel: 'Jue · E' },
        { display: 'String IV · Zhi', canvasLabel: 'Zhi · G' },
        { display: 'String V · Yu', canvasLabel: 'Yu · A' },
      ],
    },
    footer: {
      copyright: '© 2026 MÒYÙN · DIGITAL INK GALLERY',
      backTop: 'Roll Scroll · Top ↑',
    },
  },
};

function normalizeLang(value) {
  if (!value || typeof value !== 'string') return null;
  const low = value.trim().toLowerCase();
  if (SUPPORTED_LANGS.includes(low)) return low;
  return null;
}

function safeReadStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // 忽略隐私模式下存储受限
  }
}

/** 严格按 URL ?lang -> localStorage('archive-lang') -> navigator.language 检测语言 */
export function detectLanguage() {
  try {
    const params = new URLSearchParams(window.location.search);
    const paramLang = normalizeLang(params.get('lang'));
    if (paramLang) {
      safeWriteStorage(STORAGE_KEY, paramLang);
      return paramLang;
    }
  } catch {
    // 忽略异常环境
  }

  const stored = normalizeLang(safeReadStorage(STORAGE_KEY));
  if (stored) return stored;

  const browserLang = (
    (typeof navigator !== 'undefined' && (navigator.language || navigator.userLanguage)) ||
    'en'
  ).toLowerCase();
  return browserLang.startsWith('zh') ? 'zh' : 'en';
}

let currentLang = detectLanguage();
const listeners = new Set();

// 在模块加载第一时间同步根属性，避免英文排版首帧抖动
if (typeof document !== 'undefined' && document.documentElement) {
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
  document.documentElement.dataset.lang = currentLang;
}

export function getLang() {
  return currentLang;
}

/** 根据点号路径取翻译文案，并支持 {param} 模板替换 */
export function t(path, params = null, lang = currentLang) {
  const source = DICT[lang] || DICT.en;
  const parts = String(path).split('.');
  let val = source;
  for (const part of parts) {
    if (val && Object.prototype.hasOwnProperty.call(val, part)) {
      val = val[part];
    } else {
      val = undefined;
      break;
    }
  }
  if (val === undefined) return path;
  if (typeof val === 'string' && params) {
    return val.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : `{${k}}`));
  }
  return val;
}

export function onLanguageChange(fn) {
  if (typeof fn === 'function') listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 更新 <html lang/data-lang>、title、description、静态 DOM 及语言切键 */
export function applyTranslations(lang = currentLang) {
  const html = document.documentElement;
  html.lang = lang === 'en' ? 'en' : 'zh-CN';
  html.dataset.lang = lang;

  document.title = t('meta.title', null, lang);
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', t('meta.description', null, lang));

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;
    el.textContent = t(key, null, lang);
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (!key) return;
    el.innerHTML = t(key, null, lang);
  });

  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const raw = el.getAttribute('data-i18n-attr');
    if (!raw) return;
    raw.split(';').forEach((pair) => {
      const idx = pair.indexOf(':');
      if (idx === -1) return;
      const attr = pair.slice(0, idx).trim();
      const key = pair.slice(idx + 1).trim();
      if (attr && key) {
        el.setAttribute(attr, t(key, null, lang));
      }
    });
  });

  const toggleBtn = document.getElementById('lang-toggle');
  if (toggleBtn) {
    const isEn = lang === 'en';
    toggleBtn.textContent = isEn ? '中文' : 'EN';
    toggleBtn.setAttribute('aria-label', isEn ? '切换至中文' : 'Switch to English');
    toggleBtn.setAttribute('title', isEn ? '切换至中文' : 'Switch to English');
  }
}

export function setLanguage(lang) {
  const next = normalizeLang(lang);
  if (!next) return currentLang;
  currentLang = next;
  safeWriteStorage(STORAGE_KEY, currentLang);
  applyTranslations(currentLang);

  listeners.forEach((fn) => {
    try {
      fn(currentLang);
    } catch {
      // 防止单个监听器阻断其他模块刷新
    }
  });
  window.dispatchEvent(new CustomEvent('moyun:langchange', { detail: { lang: currentLang } }));
  return currentLang;
}

export function toggleLanguage() {
  return setLanguage(currentLang === 'en' ? 'zh' : 'en');
}

export function initI18n() {
  applyTranslations(currentLang);

  const toggleBtn = document.getElementById('lang-toggle');
  if (toggleBtn && !toggleBtn.dataset.i18nBound) {
    toggleBtn.dataset.i18nBound = '1';
    toggleBtn.addEventListener('click', () => {
      toggleLanguage();
    });
  }
  return currentLang;
}
