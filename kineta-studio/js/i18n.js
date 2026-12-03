/**
 * KINETA · 动形展馆 / Kinetic Museum
 * 自包含中英双语国际化引擎（零依赖、支持独立部署与实时无刷新重渲染）
 *
 * 语言检测优先级：
 * 1. URL 参数 ?lang=en 或 ?lang=zh（不区分大小写，合法时同步写入 localStorage['archive-lang']）
 * 2. localStorage.getItem('archive-lang')
 * 3. navigator.language || navigator.userLanguage || 'en'（仅 zh* 为 zh，其余全部默认 en）
 */
(function () {
  const STORAGE_KEY = 'archive-lang';

  const DICT = {
    zh: {
      meta: {
        title: 'KINETA · 动形展馆 — 新瑞士动态平面与色彩动力学美术馆',
        description:
          'KINETA 动形展馆：100vh 横向手风琴五幕撞色美术馆，融合弹性张力网格、可定制动力学排印、欧普莫尔干涉、3D 机械翻牌矩阵墙与 Risograph 三色孔版叠印台。',
      },
      common: {
        enterAct: '展开装置 ↗',
        overviewBtn: '⊞ 全景',
        langToggleLabel: 'EN',
        langToggleAria: 'Switch to English',
      },
      rail: {
        ariaLabel: '展馆主控书脊',
        homeTitle: '返回五幕全景总览 (Esc)',
        brandSub: '动形展馆',
        keysTitle: '支持键盘左右方向键、数字 1-5 切幕，Esc 回全景',
        accordionAria: '五幕动力学艺术装置',
      },
      act1: {
        sectionAria: '01 弹性张力网格',
        subTitle: '弹性张力网格',
        summary: '弹簧质点建筑经纬，指针牵引形变与点击冲击波。',
        spineAria: '切换到 01 弹性张力网格',
        spineLabel: 'ELASTIC GRID · 弹性网格',
        stageTitle: '弹性张力网格',
        hint: '移动指针牵引瑞士建筑网格 · 点击任意位置释放震荡冲击波',
        groupLayoutAria: '网格几何构图',
        layoutOrtho: '正交建筑格',
        layoutRadial: '极坐标环格',
        layoutDiagonal: '瑞士斜交格',
        groupForceAria: '指针力场模式',
        forceAttract: '引力吸附',
        forceRepel: '斥力推开',
        pulse: '释放中心冲击波',
        shuffle: '重排建筑色块',
      },
      act2: {
        sectionAria: '02 动力学排印海报',
        subTitle: '动力学排印海报',
        summary: '键入任意中英文短语，即时生成先锋律动字体海报。',
        spineAria: '切换到 02 动力学排印海报',
        spineLabel: 'KINETIC TYPE · 动态排印',
        stageTitle: '动力学排印海报',
        hint: '移动指针扭曲字形声场 · 在下方键入任意词组实时生成专属海报',
        inputLabel: '海报词组',
        inputPlaceholder: '输入中英文词组...',
        groupModeAria: '排印动力学模式',
        modeSlice: '透视挤压',
        modeWave: '波浪切片',
        modeRepel: '磁力斥散',
        nextPreset: '换一句标语',
        invert: '反相配色',
      },
      act3: {
        sectionAria: '03 欧普莫尔干涉仪',
        subTitle: '欧普莫尔干涉仪',
        summary: '精密几何光栅交叠错位，涌现迷幻流动光学视错觉。',
        spineAria: '切换到 03 欧普莫尔干涉仪',
        spineLabel: 'MOIRÉ OPTICS · 莫尔干涉',
        stageTitle: '欧普莫尔干涉仪',
        hint: '移动指针交错光栅产生干涉波纹 · 点击画布可钉住当前光栅叠加多重波场',
        groupTypeAria: '光栅几何类型',
        typeRings: '同心环栅',
        typeLines: '平行线栅',
        typeRays: '放射星芒',
        groupDensityAria: '光栅密度',
        densityLow: '疏',
        densityMid: '中',
        densityHigh: '密',
        pin: '钉住当前层',
        clear: '清除钉层',
      },
      act4: {
        sectionAria: '04 机械翻牌矩阵墙',
        subTitle: '机械翻牌矩阵墙',
        summary: '数百枚双面电磁圆片 3D 逐行翻转，支持实时钟与涂鸦。',
        spineAria: '切换到 04 机械翻牌矩阵墙',
        spineLabel: 'FLIP-DOT · 翻牌矩阵',
        stageTitle: '机械翻牌矩阵墙',
        hint: '指针掠过即拨动电磁翻片 · 可切实时机械时钟或涂鸦模式',
        groupModeAria: '翻牌墙展演模式',
        modeClock: '实时翻牌钟',
        modeRipple: '触控涟漪',
        modeWave: '机械浪潮',
        modeDraw: '自由涂鸦',
        soundOff: '机械微声：关',
        soundOn: '机械微声：开',
        sweep: '全屏扫翻',
      },
      act5: {
        sectionAria: '05 孔版丝网叠印台',
        subTitle: '孔版丝网叠印台',
        summary: '手拖青红黄三色半调油墨错位套印，一键导出高清 PNG。',
        spineAria: '切换到 05 孔版丝网叠印台',
        spineLabel: 'RISO PRINT · 孔版叠印',
        stageTitle: '孔版丝网叠印台',
        hint: '在下方选中色版后直接在画布按住拖拽错位套印 · 体验真实油墨叠色',
        groupPlateAria: '选择要拖拽的油墨色版',
        plateCyan: '● 钴青版 C',
        plateMagenta: '● 品红版 M',
        plateYellow: '● 明黄版 Y',
        groupEditionAria: '选择原创版画母版',
        edition0: '构图 I · 日蚀',
        edition1: '构图 II · 阶梯',
        edition2: '构图 III · 瞳环',
        misalign: '随机错版',
        reset: '精准套准',
        exportPng: '导出高清 PNG ↓',
      },
    },

    en: {
      meta: {
        title: 'KINETA · Kinetic Museum — Neo-Swiss Graphic & Color Dynamics',
        description:
          'KINETA Kinetic Museum: A 100vh five-act horizontal accordion gallery of Neo-Swiss graphic design featuring an Elastic Grid, Live Kinetic Type, Moiré Optics, a 3D Flip-Dot Wall, and a Risograph Print Lab.',
      },
      common: {
        enterAct: 'ENTER ACT ↗',
        overviewBtn: '⊞ OVERVIEW',
        langToggleLabel: '中文',
        langToggleAria: '切换至中文',
      },
      rail: {
        ariaLabel: 'Gallery Masthead Rail',
        homeTitle: 'Return to Five-Act Overview (Esc)',
        brandSub: 'KINETIC MUSEUM',
        keysTitle: 'Use ← → or keys 1–5 to switch acts, Esc for overview',
        accordionAria: 'Five-Act Kinetic Art Installations',
      },
      act1: {
        sectionAria: '01 Elastic Grid',
        subTitle: 'Spring-Mass Architecture',
        summary: 'Damped spring-mass Swiss grids warped by pointer tension and radial shockwaves.',
        spineAria: 'Switch to 01 Elastic Grid',
        spineLabel: 'ELASTIC GRID',
        stageTitle: 'Spring Lattice',
        hint: 'Move pointer to warp the Swiss grid · Click anywhere to unleash a shockwave',
        groupLayoutAria: 'Grid Geometry Layout',
        layoutOrtho: 'Ortho Grid',
        layoutRadial: 'Polar Ring',
        layoutDiagonal: 'Swiss Shear',
        groupForceAria: 'Pointer Force Field',
        forceAttract: 'Attract',
        forceRepel: 'Repel',
        pulse: 'Center Pulse',
        shuffle: 'Shuffle Blocks',
      },
      act2: {
        sectionAria: '02 Kinetic Type Poster',
        subTitle: 'Interactive Poster Engine',
        summary: 'Type any phrase to sculpt real-time avant-garde Swiss kinetic posters.',
        spineAria: 'Switch to 02 Kinetic Type',
        spineLabel: 'KINETIC TYPE',
        stageTitle: 'Live Poster',
        hint: 'Move pointer to warp the typographic field · Type below for a live poster',
        inputLabel: 'PHRASE',
        inputPlaceholder: 'Type a phrase...',
        groupModeAria: 'Kinetic Typography Mode',
        modeSlice: 'Stretch',
        modeWave: 'Wave Slice',
        modeRepel: 'Repel',
        nextPreset: 'Next Phrase',
        invert: 'Invert',
      },
      act3: {
        sectionAria: '03 Moiré Optics',
        subTitle: 'Op-Art Interference Lab',
        summary: 'Precision geometric gratings shift and overlap into hypnotic optical illusions.',
        spineAria: 'Switch to 03 Moiré Optics',
        spineLabel: 'MOIRÉ OPTICS',
        stageTitle: 'Op-Art Grating',
        hint: 'Move pointer to shift interference fringes · Click canvas to pin layers',
        groupTypeAria: 'Grating Geometry',
        typeRings: 'Rings',
        typeLines: 'Lines',
        typeRays: 'Sunburst',
        groupDensityAria: 'Grating Density',
        densityLow: 'Low',
        densityMid: 'Mid',
        densityHigh: 'High',
        pin: 'Pin Layer',
        clear: 'Clear Pins',
      },
      act4: {
        sectionAria: '04 Flip-Dot Matrix Wall',
        subTitle: '3D Kinetic Disc Matrix',
        summary: 'Hundreds of dual-face magnetic discs flipping in 3D with live clock and draw modes.',
        spineAria: 'Switch to 04 Flip-Dot Wall',
        spineLabel: 'FLIP-DOT WALL',
        stageTitle: 'Kinetic Matrix',
        hint: 'Sweep pointer to flip magnetic discs · Switch between live clock, wave, or draw',
        groupModeAria: 'Flip-Dot Display Mode',
        modeClock: 'Live Clock',
        modeRipple: 'Touch Ripple',
        modeWave: 'Kinetic Wave',
        modeDraw: 'Freehand Draw',
        soundOff: 'Audio: Off',
        soundOn: 'Audio: On',
        sweep: 'Full Sweep',
      },
      act5: {
        sectionAria: '05 Risograph Print Lab',
        subTitle: 'Halftone Overprint Press',
        summary: 'Drag Cyan, Magenta, and Yellow halftone plates for misregistration and HD PNG export.',
        spineAria: 'Switch to 05 Riso Print Lab',
        spineLabel: 'RISO PRINT LAB',
        stageTitle: 'Halftone Studio',
        hint: 'Select an ink plate below and drag on the canvas for Risograph misregistration',
        groupPlateAria: 'Select Ink Plate to Drag',
        plateCyan: '● Cyan C',
        plateMagenta: '● Magenta M',
        plateYellow: '● Yellow Y',
        groupEditionAria: 'Select Print Edition',
        edition0: 'I · Eclipse',
        edition1: 'II · Stairs',
        edition2: 'III · Optic',
        misalign: 'Misalign',
        reset: 'Register',
        exportPng: 'Export PNG ↓',
      },
    },
  };

  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSetStorage(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (_) {
      // 忽略无痕/受限环境存储异常
    }
  }

  function normalizeLang(val) {
    if (!val || typeof val !== 'string') return null;
    const lower = val.trim().toLowerCase();
    if (lower === 'en' || lower === 'zh') return lower;
    return null;
  }

  function detectInitialLang() {
    // 1. URL 参数 ?lang=en / ?lang=zh
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = normalizeLang(params.get('lang'));
      if (fromUrl) {
        safeSetStorage(STORAGE_KEY, fromUrl);
        return fromUrl;
      }
    } catch (_) {
      // 忽略异常
    }

    // 2. localStorage['archive-lang']
    const fromStorage = normalizeLang(safeGetStorage(STORAGE_KEY));
    if (fromStorage) {
      return fromStorage;
    }

    // 3. navigator.language（仅 zh* 为 zh，其余全部默认 en）
    const navLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return navLang.startsWith('zh') ? 'zh' : 'en';
  }

  function lookup(lang, path) {
    const segs = path.split('.');
    let node = DICT[lang] || DICT.en;
    for (let i = 0; i < segs.length; i++) {
      if (node && Object.prototype.hasOwnProperty.call(node, segs[i])) {
        node = node[segs[i]];
      } else {
        return undefined;
      }
    }
    return node;
  }

  let currentLang = detectInitialLang();
  const listeners = new Set();

  function t(key, langOverride) {
    const lang = normalizeLang(langOverride) || currentLang;
    const val = lookup(lang, key);
    if (val !== undefined) return val;
    const fallback = lookup('en', key);
    return fallback !== undefined ? fallback : key;
  }

  function applyDomTranslations(lang) {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.documentElement.dataset.lang = lang;

    // 同步 <title> 与 <meta name="description">
    document.title = t('meta.title', lang);
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t('meta.description', lang));
    }

    // 纯文本替换
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key, lang);
    });

    // HTML 片段替换
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (key) el.innerHTML = t(key, lang);
    });

    // 属性替换（支持 "attr:key" 或多条分号分隔 "aria-label:a;title:b"）
    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      const raw = el.getAttribute('data-i18n-attr');
      if (!raw) return;
      raw.split(';').forEach((pair) => {
        const trimmed = pair.trim();
        if (!trimmed) return;
        const colonIdx = trimmed.indexOf(':');
        if (colonIdx === -1) return;
        const attrName = trimmed.slice(0, colonIdx).trim();
        const key = trimmed.slice(colonIdx + 1).trim();
        if (attrName && key) {
          el.setAttribute(attrName, t(key, lang));
        }
      });
    });

    // 更新语言切换按钮
    const toggleBtn = document.getElementById('lang-toggle');
    if (toggleBtn) {
      toggleBtn.textContent = t('common.langToggleLabel', lang);
      const aria = t('common.langToggleAria', lang);
      toggleBtn.setAttribute('aria-label', aria);
      toggleBtn.setAttribute('title', aria);
    }
  }

  function setLang(nextLang, options) {
    const normalized = normalizeLang(nextLang);
    if (!normalized) return currentLang;
    const force = options && options.force;
    const changed = normalized !== currentLang;

    currentLang = normalized;
    safeSetStorage(STORAGE_KEY, currentLang);
    applyDomTranslations(currentLang);

    if (changed || force) {
      listeners.forEach((fn) => {
        try {
          fn(currentLang);
        } catch (_) {
          // 忽略单个监听回调异常，确保其他模块正常更新
        }
      });
      window.dispatchEvent(new CustomEvent('kineta:langchange', { detail: { lang: currentLang } }));
    }

    return currentLang;
  }

  function toggleLang() {
    return setLang(currentLang === 'zh' ? 'en' : 'zh');
  }

  function getLang() {
    return currentLang;
  }

  function onChange(cb) {
    if (typeof cb === 'function') {
      listeners.add(cb);
      return () => listeners.delete(cb);
    }
    return () => {};
  }

  function init() {
    applyDomTranslations(currentLang);
    const toggleBtn = document.getElementById('lang-toggle');
    if (toggleBtn && !toggleBtn.dataset.i18nBound) {
      toggleBtn.dataset.i18nBound = '1';
      toggleBtn.addEventListener('click', () => toggleLang());
    }
  }

  window.KinetaI18n = {
    getLang,
    setLang,
    toggleLang,
    t,
    onChange,
    init,
  };

  // 脚本位于 body 底部，DOM 已就绪时立即初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
