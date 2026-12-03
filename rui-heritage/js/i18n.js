/**
 * RÙI (瑞象) — Self-contained Bilingual i18n Engine (zh / en)
 * Priority: ?lang=en|zh -> localStorage('archive-lang') -> navigator.language (zh* => zh, else en)
 */
(function () {
  const STORAGE_KEY = 'archive-lang';
  const SUPPORTED = new Set(['en', 'zh']);

  const DICT = {
    zh: {
      meta: {
        title: '瑞象 · RÙI — 国漫东方美学数字影院',
        description:
          '瑞象 RÙI：致敬《雄狮少年》《大鱼海棠》《长安三万里》的 2D 唯美国漫电影互动影院，具备长按蓄力破晓击鼓、按住拖拽实时水袖揭面川剧变脸、指尖引影双灵鲤、凌空手绘敦煌长绫与真实升空礼花倒影。',
      },
      header: {
        tagline: '国漫东方画卷 · 滚轮可翻幕',
        soundTitle: '开启或关闭国风鼓点与编钟配乐',
        soundOff: '雅乐 · 静',
        soundOn: '雅乐 · 鸣',
        prevAct: '上一幕',
        nextAct: '下一幕',
        langToggleLabel: 'EN',
        langToggleAria: 'Switch to English',
        langToggleTitle: 'Switch to English',
      },
      stills: {
        act0: '雄狮逐日 · 高桩醒狮国漫原画',
        face0: '蜀韵变脸 · 朱砂忠义红脸谱',
        face1: '蜀韵变脸 · 沧澜青蓝秘纹脸谱',
        face2: '蜀韵变脸 · 霜白赤金戏韵脸谱',
        act2: '红棠游鲤 · 大鱼海棠意境原画',
        act3: '飞天流霞 · 敦煌仙境国漫原画',
        act4: '长安上元 · 盛唐古桥孔明灯海',
      },
      actions: {
        lionBtn: '长按蓄鼓 · 破晓',
        lionHint: '在画幅上长按聚气，松手爆发破晓霞光与镜头冲击',
        operaBtn: '拂袖 · 变脸',
        faceGroupLabel: '直选川剧脸谱',
        operaHint: '按住画面左右拖拽亲手「揭面」，滑过中线瞬息成变',
        koiBtn: '唤鲤 · 太极阵',
        koiHint: '轻抚或按住水面，双尾发光灵鲤将循指尖绕行成阵',
        feitianBtn: '织绫 · 满壁风',
        feitianHint: '按住画面凌空挥笔，亲手编织乘风飘飞的敦煌彩绸',
        wishDefault: '岁岁长安',
        wishPlaceholder: '题写心愿',
        wishAria: '在天灯上题写心愿',
        wishMaxLength: 6,
        wishBtn: '放飞天灯',
        fireworkBtn: '升空大礼花',
      },
      faces: ['赤红', '沧澜', '霜白'],
      rail: {
        ariaLabel: '五幕国漫电影剧目切换',
      },
      lionScrolls: ['雄狮破晓', '瑞气盈门', '长风破浪', '锦绣山河', '万事胜意'],
      chapters: [
        {
          doorEn: 'CHAPTER I',
          doorTitle: '雄狮逐日',
          tag: '第 壹 幕',
          chop: '狮',
          title: '雄狮逐日',
          en: 'CHAPTER I · THE LION DANCE',
          line: '落日熔金上高桩，红绸翻涌少年志。',
          railNum: '壹',
          railName: '雄狮逐日',
          cursorIdle: '长按蓄鼓',
          cursorActive: '聚气蓄鼓',
        },
        {
          doorEn: 'CHAPTER II',
          doorTitle: '蜀韵变脸',
          tag: '第 贰 幕',
          chop: '变',
          title: '蜀韵变脸',
          en: 'CHAPTER II · SICHUAN OPERA',
          line: '一扇风起，三面惊鸿——瞬息之间，皆是人间百态。',
          railNum: '贰',
          railName: '蜀韵变脸',
          cursorIdle: '按住揭面',
          cursorActive: '拂袖揭面',
        },
        {
          doorEn: 'CHAPTER III',
          doorTitle: '红棠游鲤',
          tag: '第 叁 幕',
          chop: '鲤',
          title: '红棠游鲤',
          en: 'CHAPTER III · KOI & BEGONIA',
          line: '海棠落碧水，双鲤曳清光，一梦入沧溟。',
          railNum: '叁',
          railName: '红棠游鲤',
          cursorIdle: '按住聚鲤',
          cursorActive: '太极游鲤',
        },
        {
          doorEn: 'CHAPTER IV',
          doorTitle: '飞天流霞',
          tag: '第 肆 幕',
          chop: '仙',
          title: '飞天流霞',
          en: 'CHAPTER IV · DUNHUANG SKY',
          line: '天衣飞扬满壁风动，千载盛唐踏云来。',
          railNum: '肆',
          railName: '飞天流霞',
          cursorIdle: '按住织绫',
          cursorActive: '凌空织绫',
        },
        {
          doorEn: 'CHAPTER V',
          doorTitle: '长安上元',
          tag: '第 伍 幕',
          chop: '灯',
          title: '长安上元',
          en: 'CHAPTER V · LANTERN NIGHT',
          line: '东风夜放花千树，手书一愿入星河。',
          railNum: '伍',
          railName: '长安上元',
          cursorIdle: '轻点烟花',
          cursorActive: '绽放星火',
        },
      ],
    },
    en: {
      meta: {
        title: 'RÙI · Auspicious Visions — Interactive Chinese Animation Cinema',
        description:
          'RÙI: An interactive 2D Chinese animation cinema honoring I Am What I Am, Big Fish & Begonia, and Chang An—featuring charge-to-drum dawn bursts, live drag-to-reveal Sichuan Opera face-changing, glowing spirit koi, Dunhuang silk weaving, and lantern fireworks.',
      },
      header: {
        tagline: 'CHINESE ANIMATION CINEMA · SCROLL TO TURN ACTS',
        soundTitle: 'Toggle Eastern percussion and chime soundscape',
        soundOff: 'SOUND · OFF',
        soundOn: 'SOUND · ON',
        prevAct: 'Previous act',
        nextAct: 'Next act',
        langToggleLabel: '中文',
        langToggleAria: '切换至中文',
        langToggleTitle: '切换至中文',
      },
      stills: {
        act0: 'The Lion Dance · High-pole southern lion painted film still',
        face0: 'Sichuan Opera · Crimson Loyalty painted mask',
        face1: 'Sichuan Opera · Azure Mystic painted mask',
        face2: 'Sichuan Opera · Ivory Gold painted mask',
        act2: 'Koi & Begonia · Twin spirit koi and crimson begonia still',
        act3: 'Dunhuang Sky · Celestial Apsaras Tang mural still',
        act4: 'Lantern Night · Tang dynasty bridge awash in sky lanterns',
      },
      actions: {
        lionBtn: 'HOLD TO DRUM · DAWN',
        lionHint: 'Press and hold across the frame to charge; release for dawn rays and drum impact.',
        operaBtn: 'SWEEP SLEEVE · SHIFT',
        faceGroupLabel: 'Select Sichuan Opera mask',
        operaHint: 'Drag horizontally across the stage to unveil the next mask—cross halfway to lock the shift.',
        koiBtn: 'SUMMON KOI · TAIJI',
        koiHint: 'Glide or hold over the mirror water to guide the twin luminous koi into a Taiji vortex.',
        feitianBtn: 'WEAVE SILK · WIND',
        feitianHint: 'Press and sweep through the clouds to weave floating Dunhuang ribbons in midair.',
        wishDefault: 'PEACE',
        wishPlaceholder: 'Write a wish',
        wishAria: 'Inscribe a wish on the sky lantern',
        wishMaxLength: 12,
        wishBtn: 'RELEASE LANTERN',
        fireworkBtn: 'FIREWORK',
      },
      faces: ['Crimson Loyalty', 'Azure Mystic', 'Ivory Gold'],
      rail: {
        ariaLabel: 'Switch between the five cinema acts',
      },
      lionScrolls: [
        'Dawn of the Lion',
        'Auspicious Blessings',
        'Ride the Gale',
        'Splendid Horizons',
        'May All Wishes Bloom',
      ],
      chapters: [
        {
          doorEn: 'CHAPTER I',
          doorTitle: 'THE LION DANCE',
          tag: 'ACT I',
          chop: 'I',
          title: 'THE LION DANCE',
          en: 'DAWN ON THE HIGH POLES · LINGNAN',
          line: 'Upon the gilded poles at dusk, crimson silk surges with a youth’s fearless heart.',
          railNum: 'I',
          railName: 'Lion Dance',
          cursorIdle: 'HOLD TO DRUM',
          cursorActive: 'CHARGING...',
        },
        {
          doorEn: 'CHAPTER II',
          doorTitle: 'SICHUAN OPERA',
          tag: 'ACT II',
          chop: 'II',
          title: 'SICHUAN OPERA',
          en: 'THE ART OF BIAN LIAN · FACE-CHANGING',
          line: 'One sweep of the fan, three fleeting masks—a heartbeat reveals a thousand mortal moods.',
          railNum: 'II',
          railName: 'Sichuan Opera',
          cursorIdle: 'DRAG TO SHIFT',
          cursorActive: 'UNVEILING...',
        },
        {
          doorEn: 'CHAPTER III',
          doorTitle: 'KOI & BEGONIA',
          tag: 'ACT III',
          chop: 'III',
          title: 'KOI & BEGONIA',
          en: 'MIRROR WATERS · SPIRIT VORTEX',
          line: 'Crimson begonias drift on jade waters as twin spirit koi trail luminous dreams into the deep.',
          railNum: 'III',
          railName: 'Koi & Begonia',
          cursorIdle: 'GUIDE KOI',
          cursorActive: 'ORBITING...',
        },
        {
          doorEn: 'CHAPTER IV',
          doorTitle: 'DUNHUANG SKY',
          tag: 'ACT IV',
          chop: 'IV',
          title: 'DUNHUANG SKY',
          en: 'CELESTIAL APSARAS · SILK ON THE WIND',
          line: 'Celestial ribbons dance across mural winds as a millennium of Tang splendor steps from the clouds.',
          railNum: 'IV',
          railName: 'Dunhuang Sky',
          cursorIdle: 'WEAVE SILK',
          cursorActive: 'WEAVING...',
        },
        {
          doorEn: 'CHAPTER V',
          doorTitle: 'LANTERN NIGHT',
          tag: 'ACT V',
          chop: 'V',
          title: 'LANTERN NIGHT',
          en: 'CHANG’AN FIRST FULL MOON · SKY LANTERNS',
          line: 'The east wind blooms a thousand fiery trees; inscribe one wish and send it to the stars.',
          railNum: 'V',
          railName: 'Lantern Night',
          cursorIdle: 'LAUNCH LANTERN',
          cursorActive: 'IGNITING...',
        },
      ],
    },
  };

  function safeGetStorage(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, value);
    } catch (_) {
      // Ignore storage access errors in restricted contexts
    }
  }

  function normalizeLang(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const clean = raw.trim().toLowerCase();
    return SUPPORTED.has(clean) ? clean : null;
  }

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = normalizeLang(params.get('lang'));
      if (fromUrl) {
        safeSetStorage(STORAGE_KEY, fromUrl);
        return fromUrl;
      }
    } catch (_) {
      // Ignore malformed search params
    }

    const fromStorage = normalizeLang(safeGetStorage(STORAGE_KEY));
    if (fromStorage) return fromStorage;

    const browserLang = String(navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return browserLang.startsWith('zh') ? 'zh' : 'en';
  }

  function resolvePath(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  let currentLang = detectInitialLang();
  const listeners = new Set();

  // Apply html attributes as early as possible to prevent typography flash
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
  document.documentElement.dataset.lang = currentLang;

  function getPack(lang = currentLang) {
    return DICT[lang] || DICT.en;
  }

  function t(key, lang = currentLang) {
    const val = resolvePath(getPack(lang), key);
    if (val !== undefined) return val;
    const fallback = resolvePath(DICT.en, key);
    return fallback !== undefined ? fallback : key;
  }

  function applyStaticDOM(lang = currentLang) {
    const pack = getPack(lang);

    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.documentElement.dataset.lang = lang;

    if (pack.meta && pack.meta.title) {
      document.title = pack.meta.title;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && pack.meta && pack.meta.description) {
      metaDesc.setAttribute('content', pack.meta.description);
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key, lang);
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      const val = t(key, lang);
      if (typeof val === 'string') el.innerHTML = val;
    });

    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      const spec = el.getAttribute('data-i18n-attr') || '';
      spec.split(',').forEach((entry) => {
        const idx = entry.indexOf(':');
        if (idx === -1) return;
        const attr = entry.slice(0, idx).trim();
        const key = entry.slice(idx + 1).trim();
        if (!attr || !key) return;
        const val = t(key, lang);
        if (typeof val === 'string') el.setAttribute(attr, val);
      });
    });

    const toggleBtn = document.getElementById('lang-toggle');
    if (toggleBtn) {
      toggleBtn.textContent = pack.header.langToggleLabel;
      toggleBtn.setAttribute('aria-label', pack.header.langToggleAria);
      toggleBtn.setAttribute('title', pack.header.langToggleTitle);
    }
  }

  function setLang(nextLang) {
    const normalized = normalizeLang(nextLang);
    if (!normalized) return currentLang;
    const prevLang = currentLang;
    currentLang = normalized;
    safeSetStorage(STORAGE_KEY, currentLang);
    applyStaticDOM(currentLang);
    listeners.forEach((cb) => {
      try {
        cb(currentLang, prevLang);
      } catch (_) {
        // Keep other listeners resilient
      }
    });
    window.dispatchEvent(new CustomEvent('rui:langchange', { detail: { lang: currentLang, prevLang } }));
    return currentLang;
  }

  function toggleLang() {
    return setLang(currentLang === 'zh' ? 'en' : 'zh');
  }

  function init() {
    applyStaticDOM(currentLang);
    const toggleBtn = document.getElementById('lang-toggle');
    if (toggleBtn && !toggleBtn.dataset.i18nBound) {
      toggleBtn.dataset.i18nBound = '1';
      toggleBtn.addEventListener('click', () => {
        toggleLang();
      });
    }
    return currentLang;
  }

  window.RuiI18n = {
    getLang: () => currentLang,
    setLang,
    toggleLang,
    t,
    getPack,
    getChapters: (lang = currentLang) => getPack(lang).chapters,
    getLionScrolls: (lang = currentLang) => getPack(lang).lionScrolls,
    getDefaultWish: (lang = currentLang) => getPack(lang).actions.wishDefault,
    getAllDefaultWishes: () => [DICT.zh.actions.wishDefault, DICT.en.actions.wishDefault],
    onChange: (cb) => {
      if (typeof cb === 'function') listeners.add(cb);
      return () => listeners.delete(cb);
    },
    applyStaticDOM,
    init,
  };
})();
