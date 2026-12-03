/**
 * RÙI (瑞象) — Interactive Cinema Master Controller
 * - Magnetic fluid aura cursor with live bilingual gesture labels
 * - Real cinema camera rig (parallax, charge dolly zoom, impact shake, ambient flash)
 * - Act II live drag-to-reveal Sichuan Opera face-changing via clip-path
 * - Palace double-door transition via scroll wheel, arrow keys, or chapter rail
 * - Live zero-reload i18n synchronization via window.RuiI18n
 */
(function () {
  const i18n = window.RuiI18n;
  if (i18n) i18n.init();

  const getChapters = () => (i18n ? i18n.getChapters() : []);
  const getLionScrolls = () => (i18n ? i18n.getLionScrolls() : []);

  const appEl = document.getElementById('film-app');
  const cameraRig = document.getElementById('camera-rig');
  const stills = Array.from(document.querySelectorAll('.film-still'));
  const operaFaces = Array.from(document.querySelectorAll('.opera-face'));
  const faceDots = Array.from(document.querySelectorAll('.face-dot'));
  const revealBlade = document.getElementById('reveal-blade');
  const sleeveSweep = document.getElementById('sleeve-sweep');
  const cinemaFlash = document.getElementById('cinema-flash');

  const auraCursor = document.getElementById('aura-cursor');
  const cursorRing = document.getElementById('cursor-ring');
  const cursorDot = document.getElementById('cursor-dot');
  const cursorLabel = document.getElementById('cursor-label');

  const fxCanvas = document.getElementById('fx-canvas');
  const doorsEl = document.getElementById('palace-doors');
  const doorNum = document.getElementById('door-num');
  const doorName = document.getElementById('door-name');

  const chapterTag = document.getElementById('chapter-tag');
  const chapterChop = document.getElementById('chapter-chop');
  const verticalTitle = document.getElementById('vertical-title');
  const subtitleEn = document.getElementById('subtitle-en');
  const subtitleLine = document.getElementById('subtitle-line');

  const sceneBars = Array.from(document.querySelectorAll('.scene-bar'));
  const railBtns = Array.from(document.querySelectorAll('.rail-btn'));
  const railGlow = document.getElementById('rail-glow');
  const poemScroll = document.getElementById('poem-scroll');
  const scrollText = document.getElementById('scroll-text');

  const soundBtn = document.getElementById('btn-sound');
  const soundLabel = document.getElementById('sound-label');
  const wishInput = document.getElementById('wish-input');

  function triggerFlash(strength = 0.35) {
    if (!cinemaFlash) return;
    cinemaFlash.style.opacity = String(Math.min(0.7, strength));
    setTimeout(() => {
      cinemaFlash.style.opacity = '0';
    }, 120);
  }

  const fx = new window.RuiCinemaFX(fxCanvas, triggerFlash);

  let activeAct = 0;
  let pendingDoorAct = 0;
  let transitioning = false;
  let lionIdx = 0;
  let shownLionIdx = 0;
  let currentFace = 0;
  let faceFlipping = false;
  let wheelLockUntil = 0;
  let soundOn = false;
  let cursorPressing = false;

  // Cinema camera rig state (parallax + charge zoom + impact shake)
  const cam = { x: 0, y: 0, tx: 0, ty: 0, zoom: 1, tZoom: 1, shake: 0 };

  // Magnetic fluid cursor physics state
  const cur = { x: -100, y: -100, rx: -100, ry: -100, ready: false };

  // Act II drag-to-reveal face-changing state
  const dragReveal = {
    active: false,
    startX: 0,
    nextFace: 1,
    progress: 0, // 0 -> 1
    dir: 1,      // 1 left-to-right | -1 right-to-left
  };

  function triggerCameraShake(amount = 9) {
    cam.shake = Math.max(cam.shake, amount);
  }

  function syncSoundLabel() {
    if (!soundLabel || !i18n) return;
    soundLabel.textContent = i18n.t(soundOn ? 'header.soundOn' : 'header.soundOff');
  }

  function syncCursorLabel() {
    if (!cursorLabel) return;
    const ch = getChapters()[activeAct];
    if (!ch) return;
    cursorLabel.textContent = cursorPressing ? ch.cursorActive : ch.cursorIdle;
  }

  function setCursorPressing(pressing) {
    cursorPressing = Boolean(pressing);
    if (auraCursor) auraCursor.classList.toggle('is-pressing', cursorPressing);
    syncCursorLabel();
  }

  function syncChapterCopy(idx) {
    const ch = getChapters()[idx];
    if (!ch) return;
    if (chapterTag) chapterTag.textContent = ch.tag;
    if (chapterChop) chapterChop.textContent = ch.chop;
    if (verticalTitle) verticalTitle.textContent = ch.title;
    if (subtitleEn) subtitleEn.textContent = ch.en;
    if (subtitleLine) subtitleLine.textContent = ch.line;
    syncCursorLabel();

    const doorCh = getChapters()[transitioning ? pendingDoorAct : idx];
    if (doorCh) {
      if (doorNum) doorNum.textContent = doorCh.doorEn;
      if (doorName) doorName.textContent = doorCh.doorTitle;
    }
  }

  function syncLionScrollCopy() {
    const scrolls = getLionScrolls();
    if (!scrollText || !scrolls.length) return;
    scrollText.textContent = scrolls[shownLionIdx % scrolls.length];
  }

  function syncWishInput() {
    if (!wishInput || !i18n) return;
    const pack = i18n.getPack();
    const defaults = i18n.getAllDefaultWishes();
    const trimmed = wishInput.value.trim();
    wishInput.maxLength = pack.actions.wishMaxLength || 12;
    if (!trimmed || defaults.includes(trimmed)) {
      wishInput.value = pack.actions.wishDefault;
    }
  }

  function syncDynamicLanguage() {
    syncChapterCopy(activeAct);
    syncSoundLabel();
    syncLionScrollCopy();
    syncWishInput();
  }

  if (i18n) {
    i18n.onChange(() => {
      syncDynamicLanguage();
    });
  }

  function commitOperaFace(nextIdx, withSpark = true, fxX = null, fxY = null) {
    currentFace = nextIdx;
    operaFaces.forEach((img, idx) => {
      img.classList.toggle('is-base', idx === currentFace);
      img.classList.remove('is-incoming');
      img.style.clipPath = '';
    });
    faceDots.forEach((dot) => dot.classList.toggle('is-active', Number(dot.dataset.pickFace) === currentFace));
    if (revealBlade) revealBlade.classList.remove('is-active');
    if (withSpark) {
      fx.burstOperaSparks(currentFace, fxX || fx.width * 0.63, fxY || fx.height * 0.38);
      triggerCameraShake(7);
      if (window.RuiSound) window.RuiSound.playOperaGong();
    }
  }

  function applyChapter(idx) {
    appEl.setAttribute('data-act', String(idx));

    stills.forEach((el) => el.classList.toggle('is-active', Number(el.dataset.still) === idx));
    sceneBars.forEach((el) => el.classList.toggle('is-active', Number(el.dataset.bar) === idx));
    railBtns.forEach((el) => el.classList.toggle('is-active', Number(el.dataset.act) === idx));

    syncChapterCopy(idx);
    if (railGlow) railGlow.style.transform = `translateX(${idx * 100}%)`;

    if (idx !== 0 && poemScroll) poemScroll.classList.remove('is-visible');
    if (idx === 1) commitOperaFace(currentFace, false);
    cam.tZoom = 1;
    fx.setAct(idx);
  }

  function switchChapter(nextIdx) {
    const chapters = getChapters();
    if (nextIdx < 0 || nextIdx >= chapters.length || nextIdx === activeAct || transitioning) return;
    transitioning = true;
    pendingDoorAct = nextIdx;

    const ch = chapters[nextIdx];
    if (doorNum && ch) doorNum.textContent = ch.doorEn;
    if (doorName && ch) doorName.textContent = ch.doorTitle;

    if (doorsEl) doorsEl.classList.add('is-closing');
    if (window.RuiSound) window.RuiSound.playChime(523.25 + nextIdx * 52);

    setTimeout(() => {
      activeAct = nextIdx;
      applyChapter(activeAct);

      setTimeout(() => {
        if (doorsEl) doorsEl.classList.remove('is-closing');
        setTimeout(() => {
          transitioning = false;
        }, 440);
      }, 210);
    }, 430);
  }

  // Rail navigation, header arrows & wheel switching
  railBtns.forEach((btn) => btn.addEventListener('click', () => switchChapter(Number(btn.dataset.act))));
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const len = getChapters().length || 5;
      switchChapter((activeAct - 1 + len) % len);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const len = getChapters().length || 5;
      switchChapter((activeAct + 1) % len);
    });
  }

  window.addEventListener('wheel', (e) => {
    const now = performance.now();
    if (now < wheelLockUntil || transitioning || Math.abs(e.deltaY) < 28) return;
    wheelLockUntil = now + 950;
    const len = getChapters().length || 5;
    if (e.deltaY > 0) switchChapter((activeAct + 1) % len);
    else switchChapter((activeAct - 1 + len) % len);
  }, { passive: true });

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      soundOn = window.RuiSound ? window.RuiSound.toggle() : false;
      soundBtn.classList.toggle('is-on', soundOn);
      syncSoundLabel();
    });
  }

  // ---- Act-specific button actions ----
  // Act I: charge drum and unveil fortune scroll
  function showLionScroll() {
    const scrolls = getLionScrolls();
    if (!scrolls.length) return;
    shownLionIdx = lionIdx % scrolls.length;
    if (scrollText) scrollText.textContent = scrolls[shownLionIdx];
    lionIdx = (lionIdx + 1) % scrolls.length;
    if (poemScroll) {
      poemScroll.classList.remove('is-visible');
      void poemScroll.offsetWidth;
      poemScroll.classList.add('is-visible');
    }
  }

  const lionBtn = document.getElementById('btn-lion-awaken');
  if (lionBtn) {
    lionBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      fx.startCharge(fx.width * 0.62, fx.height * 0.36);
      cam.tZoom = 1.055;
      setCursorPressing(true);
    });
    const finishBtnCharge = () => {
      if (!fx.charge.active) return;
      const pwr = fx.releaseCharge();
      cam.tZoom = 1;
      triggerCameraShake(6 + pwr * 8);
      showLionScroll();
      setCursorPressing(false);
      if (window.RuiSound) window.RuiSound.playLionDrum(pwr);
    };
    lionBtn.addEventListener('pointerup', finishBtnCharge);
    lionBtn.addEventListener('pointerleave', finishBtnCharge);
  }

  // Act II: quick sleeve sweep & direct mask selection
  function quickSweepFaceChange(targetIdx = null, fxX = null, fxY = null) {
    if (faceFlipping) return;
    const nextFace = targetIdx !== null ? targetIdx : (currentFace + 1) % operaFaces.length;
    if (nextFace === currentFace) return;
    faceFlipping = true;

    if (sleeveSweep) {
      sleeveSweep.classList.remove('is-sweeping');
      void sleeveSweep.offsetWidth;
      sleeveSweep.classList.add('is-sweeping');
    }

    setTimeout(() => {
      commitOperaFace(nextFace, true, fxX, fxY);
    }, 185);

    setTimeout(() => {
      faceFlipping = false;
    }, 500);
  }

  const operaBtn = document.getElementById('btn-opera-flip');
  if (operaBtn) operaBtn.addEventListener('click', () => quickSweepFaceChange());
  faceDots.forEach((dot) => dot.addEventListener('click', () => quickSweepFaceChange(Number(dot.dataset.pickFace))));

  // Act III: summon twin spirit koi Taiji vortex
  const koiBtn = document.getElementById('btn-koi-wave');
  if (koiBtn) {
    koiBtn.addEventListener('click', () => {
      fx.koiOrbitMode = true;
      fx.triggerKoiVortex();
      if (window.RuiSound) window.RuiSound.playChime(659.25);
      setTimeout(() => { fx.koiOrbitMode = false; }, 2200);
    });
  }

  // Act IV: auto-weave Dunhuang silk ribbon
  const feitianBtn = document.getElementById('btn-feitian-flow');
  if (feitianBtn) {
    feitianBtn.addEventListener('click', () => {
      fx.autoWeaveRibbon();
      if (window.RuiSound) window.RuiSound.playChime(783.99);
    });
  }

  // Act V: launch sky wish lantern & aerial firework rocket
  const wishBtn = document.getElementById('btn-wish-sky');
  const fwBtn = document.getElementById('btn-firework');

  function doLaunchWish() {
    const fallbackWish = i18n ? i18n.getDefaultWish() : 'PEACE';
    fx.launchWishLantern(wishInput ? wishInput.value : fallbackWish);
    if (window.RuiSound) window.RuiSound.playChime(587.33);
  }
  if (wishBtn) wishBtn.addEventListener('click', doLaunchWish);
  if (wishInput) wishInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doLaunchWish(); });
  if (fwBtn) {
    fwBtn.addEventListener('click', () => {
      fx.launchFireworkRocket(fx.width * (0.34 + Math.random() * 0.36), fx.height * (0.18 + Math.random() * 0.2));
      if (window.RuiSound) window.RuiSound.playChime(880);
    });
  }

  // ---- Canvas-level physics gesture dispatcher ----
  const getPos = (e) => {
    const rect = fxCanvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width || 1, h: rect.height || 1 };
  };

  fxCanvas.addEventListener('pointerdown', (e) => {
    const p = getPos(e);
    fxCanvas.setPointerCapture(e.pointerId);
    setCursorPressing(true);

    if (activeAct === 0) {
      fx.startCharge(p.x, p.y);
      cam.tZoom = 1.06;
    } else if (activeAct === 1) {
      dragReveal.active = true;
      dragReveal.startX = p.x;
      dragReveal.progress = 0;
      dragReveal.nextFace = (currentFace + 1) % operaFaces.length;
      const incoming = operaFaces[dragReveal.nextFace];
      if (incoming) {
        incoming.classList.add('is-incoming');
        incoming.style.clipPath = 'inset(0 100% 0 0)';
      }
    } else if (activeAct === 2) {
      fx.koiOrbitMode = true;
      fx.triggerKoiVortex(p.x, p.y);
      if (window.RuiSound) window.RuiSound.playChime(659.25);
    } else if (activeAct === 3) {
      fx.startWeaveRibbon(p.x, p.y);
      if (window.RuiSound) window.RuiSound.playChime(783.99);
    } else if (activeAct === 4) {
      fx.launchFireworkRocket(p.x, p.y);
      if (window.RuiSound) window.RuiSound.playChime(880);
    }
  });

  fxCanvas.addEventListener('pointermove', (e) => {
    const p = getPos(e);
    fx.onPointerMove(p.x, p.y);
    cam.tx = ((p.x / p.w) - 0.5) * -22;
    cam.ty = ((p.y / p.h) - 0.5) * -12;

    if (activeAct === 1 && dragReveal.active) {
      const dx = p.x - dragReveal.startX;
      const span = Math.max(220, p.w * 0.42);
      dragReveal.dir = dx >= 0 ? 1 : -1;
      const prog = Math.min(1, Math.abs(dx) / span);
      dragReveal.progress = prog;

      const incoming = operaFaces[dragReveal.nextFace];
      const cutPct = Math.round(prog * 100);
      if (incoming) {
        incoming.style.clipPath = dragReveal.dir > 0
          ? `inset(0 ${100 - cutPct}% 0 0)`
          : `inset(0 0 0 ${100 - cutPct}%)`;
      }
      if (revealBlade) {
        revealBlade.classList.add('is-active');
        const bladeX = dragReveal.dir > 0 ? prog * p.w : (1 - prog) * p.w;
        revealBlade.style.left = `${bladeX}px`;
        fx.emitBladeSpark(bladeX, p.y);
      }
    }
  });

  const endCanvasGesture = (e) => {
    setCursorPressing(false);

    if (activeAct === 0 && fx.charge.active) {
      const pwr = fx.releaseCharge();
      cam.tZoom = 1;
      triggerCameraShake(5 + pwr * 9);
      showLionScroll();
      if (window.RuiSound) window.RuiSound.playLionDrum(pwr);
    } else if (activeAct === 1 && dragReveal.active) {
      dragReveal.active = false;
      const prog = dragReveal.progress;
      const target = dragReveal.nextFace;
      if (prog < 0.06) {
        commitOperaFace(currentFace, false);
        const pos = getPos(e);
        quickSweepFaceChange(null, pos.x, pos.y);
      } else if (prog >= 0.32) {
        commitOperaFace(target, true, fx.width * 0.63, fx.height * 0.36);
      } else {
        commitOperaFace(currentFace, false);
      }
    } else if (activeAct === 2) {
      fx.koiOrbitMode = false;
    } else if (activeAct === 3) {
      fx.endWeaveRibbon();
    }
  };

  fxCanvas.addEventListener('pointerup', endCanvasGesture);
  fxCanvas.addEventListener('pointercancel', endCanvasGesture);
  fxCanvas.addEventListener('pointerleave', () => {
    fx.onPointerLeave();
    cam.tx = 0;
    cam.ty = 0;
  });

  // Global fluid cursor tracking and UI hover morph
  window.addEventListener('pointermove', (e) => {
    cur.x = e.clientX;
    cur.y = e.clientY;
    if (!cur.ready) {
      cur.rx = cur.x;
      cur.ry = cur.y;
      cur.ready = true;
      if (auraCursor) auraCursor.classList.add('is-visible');
    }
    const overUI = Boolean(e.target && e.target.closest('button, input, a'));
    if (auraCursor) auraCursor.classList.toggle('is-hover-ui', overUI);
  });

  document.addEventListener('mouseleave', () => {
    if (auraCursor) auraCursor.classList.remove('is-visible');
  });

  window.addEventListener('keydown', (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const len = getChapters().length || 5;
    if (e.key === 'ArrowRight') switchChapter((activeAct + 1) % len);
    else if (e.key === 'ArrowLeft') switchChapter((activeAct - 1 + len) % len);
    else if (/^[1-5]$/.test(e.key)) switchChapter(Number(e.key) - 1);
  });

  window.addEventListener('resize', () => fx.resize());

  fx.resize();
  applyChapter(0);
  syncDynamicLanguage();

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // Cinema camera synthesis (parallax + charge zoom + shake + organic breathing)
    cam.x += (cam.tx - cam.x) * 0.065;
    cam.y += (cam.ty - cam.y) * 0.065;
    cam.zoom += (cam.tZoom - cam.zoom) * 0.06;
    cam.shake *= 0.86;
    const sx = cam.shake > 0.2 ? (Math.random() - 0.5) * cam.shake * 1.8 : 0;
    const sy = cam.shake > 0.2 ? (Math.random() - 0.5) * cam.shake * 1.8 : 0;
    const driftX = Math.sin(now * 0.00036) * 3.5;
    const driftY = Math.cos(now * 0.00028) * 2.5;
    if (cameraRig) {
      cameraRig.style.transform =
        `translate3d(${(cam.x + driftX + sx).toFixed(2)}px, ${(cam.y + driftY + sy).toFixed(2)}px, 0) scale(${cam.zoom.toFixed(4)})`;
    }

    // Inertial tracking for magnetic cursor
    if (cur.ready && cursorDot && cursorRing) {
      cur.rx += (cur.x - cur.rx) * 0.16;
      cur.ry += (cur.y - cur.ry) * 0.16;
      cursorDot.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
      cursorRing.style.transform = `translate3d(${cur.rx.toFixed(1)}px, ${cur.ry.toFixed(1)}px, 0)`;
    }

    fx.updateAndRender(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
