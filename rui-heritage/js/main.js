/**
 * 瑞象 · RÙI V4.5 高阶交互电影总控
 * - 东方磁吸流体自定义光标（随当前幕切换微标签 + 悬停磁吸 + 按住聚气）
 * - 真实电影镜头运动引擎（长按推进 Dolly Zoom + 击鼓/变脸瞬时镜头微震 + 环境光闪）
 * - 幕 02 蜀韵变脸：真正支持按住鼠标左右拖拽 clip-path 亲手「水袖揭面」，滑过中线瞬息变脸！
 * - 滚轮轻拨 & 键盘方向键无缝触发故宫红釉双开宫门流金转场
 */
(function () {
  const CHAPTERS = [
    {
      doorEn: 'CHAPTER I',
      tag: '第 壹 幕',
      chop: '狮',
      title: '雄狮逐日',
      en: 'CHAPTER I · THE LION DANCE',
      line: '落日熔金上高桩，红绸翻涌少年志。',
      cursorHint: '长按蓄鼓',
    },
    {
      doorEn: 'CHAPTER II',
      tag: '第 贰 幕',
      chop: '变',
      title: '蜀韵变脸',
      en: 'CHAPTER II · SICHUAN OPERA',
      line: '一扇风起，三面惊鸿——瞬息之间，皆是人间百态。',
      cursorHint: '按住揭面',
    },
    {
      doorEn: 'CHAPTER III',
      tag: '第 叁 幕',
      chop: '鲤',
      title: '红棠游鲤',
      en: 'CHAPTER III · KOI & BEGONIA',
      line: '海棠落碧水，双鲤曳清光，一梦入沧溟。',
      cursorHint: '按住聚鲤',
    },
    {
      doorEn: 'CHAPTER IV',
      tag: '第 肆 幕',
      chop: '仙',
      title: '飞天流霞',
      en: 'CHAPTER IV · DUNHUANG SKY',
      line: '天衣飞扬满壁风动，千载盛唐踏云来。',
      cursorHint: '按住织绫',
    },
    {
      doorEn: 'CHAPTER V',
      tag: '第 伍 幕',
      chop: '灯',
      title: '长安上元',
      en: 'CHAPTER V · LANTERN NIGHT',
      line: '东风夜放花千树，手书一愿入星河。',
      cursorHint: '轻点烟花',
    },
  ];

  const LION_SCROLLS = ['雄狮破晓', '瑞气盈门', '长风破浪', '锦绣山河', '万事胜意'];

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

  function triggerFlash(strength = 0.35) {
    if (!cinemaFlash) return;
    cinemaFlash.style.opacity = String(Math.min(0.7, strength));
    setTimeout(() => {
      cinemaFlash.style.opacity = '0';
    }, 120);
  }

  const fx = new window.RuiCinemaFX(fxCanvas, triggerFlash);

  let activeAct = 0;
  let transitioning = false;
  let lionIdx = 0;
  let currentFace = 0;
  let faceFlipping = false;
  let wheelLockUntil = 0;

  // 真实电影镜头状态（视差 + 蓄力推进 Zoom + 冲击震屏 Shake）
  const cam = { x: 0, y: 0, tx: 0, ty: 0, zoom: 1, tZoom: 1, shake: 0 };

  // 自定义流体光标物理状态
  const cur = { x: -100, y: -100, rx: -100, ry: -100, ready: false };

  // 幕 02 亲手按住拖拽实时揭面状态
  const dragReveal = {
    active: false,
    startX: 0,
    nextFace: 1,
    progress: 0, // 0 -> 1
    dir: 1,      // 1 从左往右揭 | -1 从右往左揭
  };

  function triggerCameraShake(amount = 9) {
    cam.shake = Math.max(cam.shake, amount);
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
    const ch = CHAPTERS[idx];
    appEl.setAttribute('data-act', String(idx));

    stills.forEach((el) => el.classList.toggle('is-active', Number(el.dataset.still) === idx));
    sceneBars.forEach((el) => el.classList.toggle('is-active', Number(el.dataset.bar) === idx));
    railBtns.forEach((el) => el.classList.toggle('is-active', Number(el.dataset.act) === idx));

    if (chapterTag) chapterTag.textContent = ch.tag;
    if (chapterChop) chapterChop.textContent = ch.chop;
    if (verticalTitle) verticalTitle.textContent = ch.title;
    if (subtitleEn) subtitleEn.textContent = ch.en;
    if (subtitleLine) subtitleLine.textContent = ch.line;
    if (cursorLabel) cursorLabel.textContent = ch.cursorHint;
    if (railGlow) railGlow.style.transform = `translateX(${idx * 100}%)`;

    if (idx !== 0 && poemScroll) poemScroll.classList.remove('is-visible');
    if (idx === 1) commitOperaFace(currentFace, false);
    cam.tZoom = 1;
    fx.setAct(idx);
  }

  function switchChapter(nextIdx) {
    if (nextIdx < 0 || nextIdx >= CHAPTERS.length || nextIdx === activeAct || transitioning) return;
    transitioning = true;

    const ch = CHAPTERS[nextIdx];
    if (doorNum) doorNum.textContent = ch.doorEn;
    if (doorName) doorName.textContent = ch.title;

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

  // 导航与滚轮切幕
  railBtns.forEach((btn) => btn.addEventListener('click', () => switchChapter(Number(btn.dataset.act))));
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  if (prevBtn) prevBtn.addEventListener('click', () => switchChapter((activeAct - 1 + CHAPTERS.length) % CHAPTERS.length));
  if (nextBtn) nextBtn.addEventListener('click', () => switchChapter((activeAct + 1) % CHAPTERS.length));

  window.addEventListener('wheel', (e) => {
    const now = performance.now();
    if (now < wheelLockUntil || transitioning || Math.abs(e.deltaY) < 28) return;
    wheelLockUntil = now + 950;
    if (e.deltaY > 0) switchChapter((activeAct + 1) % CHAPTERS.length);
    else switchChapter((activeAct - 1 + CHAPTERS.length) % CHAPTERS.length);
  }, { passive: true });

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const on = window.RuiSound ? window.RuiSound.toggle() : false;
      soundBtn.classList.toggle('is-on', on);
      if (soundLabel) soundLabel.textContent = on ? '雅乐 · 鸣' : '雅乐 · 静';
    });
  }

  // ---- 五幕专属按钮交互（与手势交互形成丝滑联动） ----
  // 幕 0：长按按钮蓄力或单击即爆破晓神光
  function showLionScroll() {
    if (scrollText) scrollText.textContent = LION_SCROLLS[lionIdx];
    lionIdx = (lionIdx + 1) % LION_SCROLLS.length;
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
      if (auraCursor) auraCursor.classList.add('is-pressing');
    });
    const finishBtnCharge = () => {
      if (!fx.charge.active) return;
      const pwr = fx.releaseCharge();
      cam.tZoom = 1;
      triggerCameraShake(6 + pwr * 8);
      showLionScroll();
      if (auraCursor) auraCursor.classList.remove('is-pressing');
      if (window.RuiSound) window.RuiSound.playLionDrum(pwr);
    };
    lionBtn.addEventListener('pointerup', finishBtnCharge);
    lionBtn.addEventListener('pointerleave', finishBtnCharge);
  }

  // 幕 1：一键拂袖变脸 + 直选脸谱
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

  // 幕 2：唤鲤太极阵
  const koiBtn = document.getElementById('btn-koi-wave');
  if (koiBtn) {
    koiBtn.addEventListener('click', () => {
      fx.koiOrbitMode = true;
      fx.triggerKoiVortex();
      if (window.RuiSound) window.RuiSound.playChime(659.25);
      setTimeout(() => { fx.koiOrbitMode = false; }, 2200);
    });
  }

  // 幕 3：一键自动编织飞天彩绫
  const feitianBtn = document.getElementById('btn-feitian-flow');
  if (feitianBtn) {
    feitianBtn.addEventListener('click', () => {
      fx.autoWeaveRibbon();
      if (window.RuiSound) window.RuiSound.playChime(783.99);
    });
  }

  // 幕 4：放飞天灯 + 真实升空大礼花
  const wishInput = document.getElementById('wish-input');
  const wishBtn = document.getElementById('btn-wish-sky');
  const fwBtn = document.getElementById('btn-firework');

  function doLaunchWish() {
    fx.launchWishLantern(wishInput ? wishInput.value : '岁岁长安');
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

  // ---- 画布级高阶物理手势总调度 ----
  const getPos = (e) => {
    const rect = fxCanvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width || 1, h: rect.height || 1 };
  };

  fxCanvas.addEventListener('pointerdown', (e) => {
    const p = getPos(e);
    fxCanvas.setPointerCapture(e.pointerId);
    if (auraCursor) auraCursor.classList.add('is-pressing');

    if (activeAct === 0) {
      // 长按蓄力聚气，镜头缓缓推进
      fx.startCharge(p.x, p.y);
      cam.tZoom = 1.06;
    } else if (activeAct === 1) {
      // 幕 02 亲手按住拖拽实时水袖揭面！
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
      // 按住水面：双尾发光灵鲤绕指尖成太极阵！
      fx.koiOrbitMode = true;
      fx.triggerKoiVortex(p.x, p.y);
      if (window.RuiSound) window.RuiSound.playChime(659.25);
    } else if (activeAct === 3) {
      // 按住敦煌云海：凌空手绘织绫！
      fx.startWeaveRibbon(p.x, p.y);
      if (window.RuiSound) window.RuiSound.playChime(783.99);
    } else if (activeAct === 4) {
      // 点击夜空：从古桥发射真实流火礼花弹至精确落点绽放！
      fx.launchFireworkRocket(p.x, p.y);
      if (window.RuiSound) window.RuiSound.playChime(880);
    }
  });

  fxCanvas.addEventListener('pointermove', (e) => {
    const p = getPos(e);
    fx.onPointerMove(p.x, p.y);
    cam.tx = ((p.x / p.w) - 0.5) * -22;
    cam.ty = ((p.y / p.h) - 0.5) * -12;

    // 幕 02 实时更新水袖揭面 clip-path 进度与刀锋流金光带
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
    if (auraCursor) auraCursor.classList.remove('is-pressing');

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
        // 轻点直接一键水袖变脸
        commitOperaFace(currentFace, false);
        const pos = getPos(e);
        quickSweepFaceChange(null, pos.x, pos.y);
      } else if (prog >= 0.32) {
        // 拖拽过阈值，清锣定格完成变脸！
        commitOperaFace(target, true, fx.width * 0.63, fx.height * 0.36);
      } else {
        // 未拉过阈值，弹性还原原脸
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

  // 磁吸流体光标全局追踪与控件悬停变形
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
    if (e.key === 'ArrowRight') switchChapter((activeAct + 1) % CHAPTERS.length);
    else if (e.key === 'ArrowLeft') switchChapter((activeAct - 1 + CHAPTERS.length) % CHAPTERS.length);
    else if (/^[1-5]$/.test(e.key)) switchChapter(Number(e.key) - 1);
  });

  window.addEventListener('resize', () => fx.resize());

  fx.resize();
  applyChapter(0);

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // 电影运镜合成（视差 + 蓄力推进 + 冲击震屏 + 呼吸微动）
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

    // 磁吸流体光标惯性追踪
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
