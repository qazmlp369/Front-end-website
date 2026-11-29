/**
 * 瑞象 · RÙI V4 国漫东方美学数字影院总控
 * - 电影级 3D 镜头微移视差
 * - 故宫红釉暖金双开宫门流金转场
 * - 同机位三面四川川剧真·瞬息变脸（水袖扇影扫过瞬间无痕切换 3 张国漫实画）
 * - 竖排国漫电影片名题跋 + 底部朱砂细轴五幕片单轨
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
    },
    {
      doorEn: 'CHAPTER II',
      tag: '第 贰 幕',
      chop: '变',
      title: '蜀韵变脸',
      en: 'CHAPTER II · SICHUAN OPERA',
      line: '一扇风起，三面惊鸿——瞬息之间，皆是人间百态。',
    },
    {
      doorEn: 'CHAPTER III',
      tag: '第 叁 幕',
      chop: '鲤',
      title: '红棠游鲤',
      en: 'CHAPTER III · KOI & BEGONIA',
      line: '海棠落碧水，双鲤曳清光，一梦入沧溟。',
    },
    {
      doorEn: 'CHAPTER IV',
      tag: '第 肆 幕',
      chop: '仙',
      title: '飞天流霞',
      en: 'CHAPTER IV · DUNHUANG SKY',
      line: '天衣飞扬满壁风动，千载盛唐踏云来。',
    },
    {
      doorEn: 'CHAPTER V',
      tag: '第 伍 幕',
      chop: '灯',
      title: '长安上元',
      en: 'CHAPTER V · LANTERN NIGHT',
      line: '东风夜放花千树，手书一愿入星河。',
    },
  ];

  const LION_SCROLLS = ['雄狮破晓', '瑞气盈门', '长风破浪', '锦绣山河', '万事胜意'];

  const appEl = document.getElementById('film-app');
  const cameraRig = document.getElementById('camera-rig');
  const stills = Array.from(document.querySelectorAll('.film-still'));
  const operaFaces = Array.from(document.querySelectorAll('.opera-face'));
  const faceDots = Array.from(document.querySelectorAll('.face-dot'));
  const sleeveSweep = document.getElementById('sleeve-sweep');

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

  const fx = new window.RuiAnimeEffects(fxCanvas);
  let activeAct = 0;
  let transitioning = false;
  let lionIdx = 0;
  let currentFace = 0;
  let faceFlipping = false;
  let lastSwipeX = 0;
  let lastSwipeAt = 0;
  let parallax = { x: 0, y: 0, tx: 0, ty: 0 };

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
    if (railGlow) railGlow.style.transform = `translateX(${idx * 100}%)`;

    if (idx !== 0 && poemScroll) poemScroll.classList.remove('is-visible');
    fx.setAct(idx);
  }

  /** 故宫红釉暖金双开宫门流金转场 */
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
        }, 450);
      }, 210);
    }, 440);
  }

  railBtns.forEach((btn) => btn.addEventListener('click', () => switchChapter(Number(btn.dataset.act))));
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  if (prevBtn) prevBtn.addEventListener('click', () => switchChapter((activeAct - 1 + CHAPTERS.length) % CHAPTERS.length));
  if (nextBtn) nextBtn.addEventListener('click', () => switchChapter((activeAct + 1) % CHAPTERS.length));

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const on = window.RuiSound ? window.RuiSound.toggle() : false;
      soundBtn.classList.toggle('is-on', on);
      if (soundLabel) soundLabel.textContent = on ? '雅乐 · 鸣' : '雅乐 · 静';
    });
  }

  // ---- 五幕电影级微交互 ----
  // 壹 · 雄狮逐日
  function triggerLion(x, y) {
    if (scrollText) scrollText.textContent = LION_SCROLLS[lionIdx];
    lionIdx = (lionIdx + 1) % LION_SCROLLS.length;
    if (poemScroll) {
      poemScroll.classList.remove('is-visible');
      void poemScroll.offsetWidth;
      poemScroll.classList.add('is-visible');
    }
    fx.burstLionPetals(x, y);
    if (window.RuiSound) window.RuiSound.playLionDrum(true);
  }

  const lionBtn = document.getElementById('btn-lion-awaken');
  if (lionBtn) lionBtn.addEventListener('click', () => triggerLion());

  // 贰 · 蜀韵变脸（真正同机位水袖扇影瞬息切谱！）
  function triggerFaceChange(targetIdx = null, fxX = null, fxY = null) {
    if (faceFlipping) return;
    const nextFace = targetIdx !== null ? targetIdx : (currentFace + 1) % operaFaces.length;
    if (nextFace === currentFace) return;
    faceFlipping = true;

    if (sleeveSweep) {
      sleeveSweep.classList.remove('is-sweeping');
      void sleeveSweep.offsetWidth;
      sleeveSweep.classList.add('is-sweeping');
    }
    if (window.RuiSound) window.RuiSound.playOperaGong();

    // 水袖流金扇影扫至屏幕正中瞬间（195ms）无痕替换同机位原画脸谱
    setTimeout(() => {
      currentFace = nextFace;
      operaFaces.forEach((img) => img.classList.toggle('is-shown', Number(img.dataset.face) === currentFace));
      faceDots.forEach((dot) => dot.classList.toggle('is-active', Number(dot.dataset.pickFace) === currentFace));
      fx.burstOperaSparks(currentFace, fxX || fx.width * 0.63, fxY || fx.height * 0.38);
    }, 195);

    setTimeout(() => {
      faceFlipping = false;
    }, 520);
  }

  const operaBtn = document.getElementById('btn-opera-flip');
  if (operaBtn) operaBtn.addEventListener('click', () => triggerFaceChange());
  faceDots.forEach((dot) => {
    dot.addEventListener('click', () => triggerFaceChange(Number(dot.dataset.pickFace)));
  });

  // 叁 · 红棠游鲤
  const koiBtn = document.getElementById('btn-koi-wave');
  if (koiBtn) {
    koiBtn.addEventListener('click', () => {
      fx.dropBegoniaRipple();
      if (window.RuiSound) window.RuiSound.playChime(659.25);
    });
  }

  // 肆 · 飞天流霞
  const feitianBtn = document.getElementById('btn-feitian-flow');
  if (feitianBtn) {
    feitianBtn.addEventListener('click', () => {
      fx.showerFeitianPetals();
      if (window.RuiSound) window.RuiSound.playChime(783.99);
    });
  }

  // 伍 · 长安上元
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
      fx.burstFirework(fx.width * (0.36 + Math.random() * 0.34), fx.height * (0.18 + Math.random() * 0.22));
      if (window.RuiSound) window.RuiSound.playChime(880);
    });
  }

  // 画布鼠标手势与点击交互
  fxCanvas.addEventListener('pointermove', (e) => {
    const rect = fxCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    fx.onPointerMove(x, y);
    parallax.tx = ((x / (rect.width || 1)) - 0.5) * -18;
    parallax.ty = ((y / (rect.height || 1)) - 0.5) * -10;

    // 幕 02 鼠标快速横扫「拂袖变脸」
    const dx = Math.abs(x - lastSwipeX);
    lastSwipeX = x;
    if (activeAct === 1 && dx > 48 && performance.now() - lastSwipeAt > 680) {
      lastSwipeAt = performance.now();
      triggerFaceChange(null, x, y);
    }
  });

  fxCanvas.addEventListener('pointerleave', () => {
    fx.onPointerLeave();
    parallax.tx = 0;
    parallax.ty = 0;
  });

  fxCanvas.addEventListener('pointerdown', (e) => {
    const rect = fxCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (activeAct === 0) triggerLion(x, y);
    else if (activeAct === 1) triggerFaceChange(null, x, y);
    else if (activeAct === 2) { fx.dropBegoniaRipple(x, y); if (window.RuiSound) window.RuiSound.playChime(659.25); }
    else if (activeAct === 3) { fx.showerFeitianPetals(); if (window.RuiSound) window.RuiSound.playChime(783.99); }
    else if (activeAct === 4) { fx.burstFirework(x, y); if (window.RuiSound) window.RuiSound.playChime(880); }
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
    parallax.x += (parallax.tx - parallax.x) * 0.06;
    parallax.y += (parallax.ty - parallax.y) * 0.06;
    const driftX = Math.sin(now * 0.00036) * 3.5;
    const driftY = Math.cos(now * 0.00028) * 2.5;
    if (cameraRig) {
      cameraRig.style.transform = `translate3d(${(parallax.x + driftX).toFixed(2)}px, ${(parallax.y + driftY).toFixed(2)}px, 0)`;
    }
    fx.updateAndRender(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
