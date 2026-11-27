/**
 * LUMA · 光境空间 — Apple 级空间与微交互主编排引擎
 * 涵盖：全站氛围色域实时同步、顶部吸顶毛玻璃深/浅自适应切换、1:1 滚动逐字点亮、
 * visionOS 3D 空间视差与分层拆解、物理胡克弹簧片、极光呼吸花瓣、实时光学透镜。
 */

import { MOODS, LiquidOrbStage } from './liquid-orb.js';
import { MorphingTheater } from './theater.js';

const MOOD_KEYS = ['aurora', 'solstice', 'viridian', 'titanium'];

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('apple-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
}

// ---------------------------------------------------------------------------
// 1. 全站氛围光学情绪色域联动（顶部光球、CSS 变量、剧场与色球按钮全部同步）
// ---------------------------------------------------------------------------
function initMoodSystem(orbStage, theater) {
  let currentKey = 'aurora';
  const root = document.documentElement;
  const moodNameOut = document.getElementById('palette-active-name');
  const allMoodBtns = Array.from(document.querySelectorAll('[data-mood]'));

  const applyMood = (key, announce = false) => {
    const mood = MOODS[key];
    if (!mood) return;
    currentKey = key;

    root.style.setProperty('--mood-a', mood.css.a);
    root.style.setProperty('--mood-b', mood.css.b);
    root.style.setProperty('--mood-c', mood.css.c);
    root.style.setProperty('--mood-glow', mood.css.glow);

    orbStage?.setMood(key);
    theater?.setMood(key);

    allMoodBtns.forEach((btn) => {
      const active = btn.dataset.mood === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (moodNameOut) moodNameOut.textContent = mood.name;
    if (announce) showToast(`已切换光境情绪 · ${mood.name}`);
  };

  allMoodBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyMood(btn.dataset.mood, true));
  });

  applyMood('aurora', false);

  return {
    cycleMood: () => {
      const next = MOOD_KEYS[(MOOD_KEYS.indexOf(currentKey) + 1) % MOOD_KEYS.length];
      applyMood(next, true);
    },
  };
}

// ---------------------------------------------------------------------------
// 2. 1:1 滚动逐字点亮宣言舞台 (Scroll-Scrubbed Kinetic Typography)
// ---------------------------------------------------------------------------
function initKineticTypography() {
  const section = document.getElementById('kinetic');
  const container = document.getElementById('kinetic-text');
  const meterFill = document.getElementById('kinetic-meter-fill');
  const meterPct = document.getElementById('kinetic-meter-pct');
  if (!section || !container) return;

  const segments = [
    { text: '光有了重量，', accent: false },
    { text: '\n界面便有了呼吸。', accent: true },
    { text: '\n在每一次轻触、滑动与停顿之间，', accent: false },
    { text: '重新感知丝滑而克制的数字美学。', accent: false },
  ];

  container.innerHTML = '';
  const charSpans = [];

  segments.forEach((seg) => {
    for (const ch of seg.text) {
      if (ch === '\n') {
        container.appendChild(document.createElement('br'));
      } else {
        const span = document.createElement('span');
        span.className = seg.accent ? 'kinetic-char is-accent' : 'kinetic-char';
        span.textContent = ch;
        container.appendChild(span);
        charSpans.push(span);
      }
    }
  });

  const update = () => {
    const rect = section.getBoundingClientRect();
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const raw = -rect.top / scrollable;
    const progress = Math.max(0, Math.min(1, raw));

    const litCount = Math.round(progress * charSpans.length);
    charSpans.forEach((span, idx) => {
      span.classList.toggle('is-lit', idx < litCount);
    });

    if (meterFill) meterFill.style.transform = `scaleX(${progress.toFixed(3)})`;
    if (meterPct) meterPct.textContent = `${String(Math.round(progress * 100)).padStart(3, '0')}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

// ---------------------------------------------------------------------------
// 3. visionOS 3D 空间分层玻璃视窗 (鼠标 3D 阻尼跟随 + 3 档弹性切换)
// ---------------------------------------------------------------------------
function initSpatialStage() {
  const stage = document.getElementById('spatial-stage');
  const rig = document.getElementById('spatial-rig');
  const glare = document.getElementById('spatial-glare');
  const thumb = document.getElementById('segmented-thumb');
  const buttons = Array.from(document.querySelectorAll('[data-spatial-btn]'));
  if (!stage || !rig) return;

  let mode = 'tilt'; // flat | tilt | explode

  const setMode = (nextMode, idx) => {
    mode = nextMode;
    rig.setAttribute('data-spatial-mode', mode);
    buttons.forEach((b, i) => {
      const active = i === idx;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    if (thumb) {
      thumb.style.transform = `translateX(${idx * 100}%)`;
    }
    if (mode === 'flat') {
      rig.style.transform = 'rotateX(0deg) rotateY(0deg)';
    } else if (mode === 'explode') {
      rig.style.transform = '';
    } else {
      rig.style.transform = 'rotateX(6deg) rotateY(-8deg)';
    }
  };

  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', () => setMode(btn.dataset.spatialBtn, idx));
  });

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    if (glare) {
      glare.style.setProperty('--gx', `${(nx * 100).toFixed(1)}%`);
      glare.style.setProperty('--gy', `${(ny * 100).toFixed(1)}%`);
    }

    if (mode === 'tilt') {
      const rotY = (nx - 0.5) * 26;
      const rotX = (0.5 - ny) * 20;
      rig.style.transition = 'transform 140ms ease-out';
      rig.style.transform = `rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`;
    } else if (mode === 'explode') {
      const rotY = -24 + (nx - 0.5) * 16;
      const rotX = 24 + (0.5 - ny) * 12;
      rig.style.transition = 'transform 160ms ease-out';
      rig.style.transform = `rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) rotateZ(4deg) scale(0.88)`;
    }
  });

  stage.addEventListener('pointerleave', () => {
    rig.style.transition = 'transform 760ms cubic-bezier(0.16, 1, 0.3, 1)';
    if (mode === 'tilt') rig.style.transform = 'rotateX(6deg) rotateY(-8deg)';
    else if (mode === 'explode') rig.style.transform = '';
    else rig.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });

  setMode('tilt', 1);
}

// ---------------------------------------------------------------------------
// 4. Apple Bento 微交互玩具（真实弹簧物理片 + 呼吸花瓣 + 实时光学透镜）
// ---------------------------------------------------------------------------
function initBentoToys() {
  // 玩具 A：胡克定律阻尼弹簧悬浮圆片
  const arena = document.getElementById('spring-arena');
  const puck = document.getElementById('spring-puck');
  const line = document.getElementById('spring-line');

  if (arena && puck && line) {
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let dragging = false;

    const getCenter = () => {
      const rect = arena.getBoundingClientRect();
      return { cx: rect.width / 2, cy: rect.height / 2, rect };
    };

    const setFromPointer = (clientX, clientY) => {
      const { cx, cy, rect } = getCenter();
      const maxX = cx - 42;
      const maxY = cy - 42;
      x = Math.max(-maxX, Math.min(maxX, clientX - rect.left - cx));
      y = Math.max(-maxY, Math.min(maxY, clientY - rect.top - cy));
      vx = 0;
      vy = 0;
    };

    arena.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragging = true;
      try {
        arena.setPointerCapture(e.pointerId);
      } catch {
        // 忽略合成事件异常
      }
      setFromPointer(e.clientX, e.clientY);
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        if (!dragging) return;
        setFromPointer(e.clientX, e.clientY);
      },
      { passive: true }
    );

    window.addEventListener('pointerup', () => {
      dragging = false;
    });

    const tickSpring = () => {
      if (!dragging) {
        const stiffness = 0.14;
        const damping = 0.78;
        vx = (vx - x * stiffness) * damping;
        vy = (vy - y * stiffness) * damping;
        x += vx;
        y += vy;
        if (Math.abs(x) < 0.05 && Math.abs(vx) < 0.05) x = 0;
        if (Math.abs(y) < 0.05 && Math.abs(vy) < 0.05) y = 0;
      }

      const { cx, cy } = getCenter();
      puck.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px))`;
      line.setAttribute('x1', String(cx));
      line.setAttribute('y1', String(cy));
      line.setAttribute('x2', String(cx + x));
      line.setAttribute('y2', String(cy + y));
      requestAnimationFrame(tickSpring);
    };
    tickSpring();
  }

  // 玩具 B：Apple Watch 呼吸极光花瓣节奏切换
  const breatheStage = document.getElementById('breathe-stage');
  const breatheLabel = document.getElementById('breathe-label');
  breatheStage?.addEventListener('click', () => {
    const fast = breatheStage.classList.toggle('is-fast');
    if (breatheLabel) {
      breatheLabel.textContent = fast ? '轻律动模式 · 4s / 周期（点击切换）' : '深呼吸模式 · 8s / 周期（点击切换）';
    }
  });

  // 玩具 C：实时光学玻璃放大透镜
  const loupeArena = document.getElementById('loupe-arena');
  const loupeLens = document.getElementById('loupe-lens');
  const loupeMag = document.getElementById('loupe-mag');
  if (loupeArena && loupeLens) {
    loupeArena.addEventListener('pointermove', (e) => {
      const rect = loupeArena.getBoundingClientRect();
      const lx = Math.max(40, Math.min(rect.width - 40, e.clientX - rect.left));
      const ly = Math.max(40, Math.min(rect.height - 40, e.clientY - rect.top));
      loupeLens.style.left = `${lx}px`;
      loupeLens.style.top = `${ly}px`;
      if (loupeMag) {
        loupeMag.textContent = `${Math.round((lx / rect.width) * 100)} · ${Math.round((ly / rect.height) * 100)}`;
      }
    });
  }
}

// ---------------------------------------------------------------------------
// 5. 吸顶 Apple 毛玻璃导航栏：随黑白章节自动反色 + 锚点高亮
// ---------------------------------------------------------------------------
function initAdaptiveNav() {
  const nav = document.getElementById('apple-nav');
  const lightStart = document.getElementById('theater');
  const darkEnd = document.getElementById('closing');
  const links = Array.from(document.querySelectorAll('.nav-link'));
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  const sync = () => {
    const y = window.scrollY;
    if (nav && lightStart && darkEnd) {
      const inLight = y + 60 >= lightStart.offsetTop && y + 60 < darkEnd.offsetTop;
      nav.classList.toggle('is-light', inLight);
    }

    const marker = y + window.innerHeight * 0.32;
    let activeHref = '#top';
    for (const sec of sections) {
      if (sec.offsetTop <= marker) activeHref = `#${sec.id}`;
    }
    links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === activeHref));
  };

  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync, { passive: true });
  sync();
}

// ---------------------------------------------------------------------------
// 总入口
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const orbCanvas = document.getElementById('hero-orb-canvas');
  let moodController = null;

  const orbStage = orbCanvas
    ? new LiquidOrbStage(orbCanvas, {
        onCycleMood: () => moodController?.cycleMood(),
      })
    : null;

  const theater = new MorphingTheater();
  moodController = initMoodSystem(orbStage, theater);

  initKineticTypography();
  initSpatialStage();
  initBentoToys();
  initAdaptiveNav();
});
