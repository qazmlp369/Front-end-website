/**
 * 瑞象 · RÙI V2 总控
 * - 电影级 3D 视差空间追踪 + 实时光影交互层驱动
 * - 精修朱漆双开宫门流金转场与过场幕名
 * - 左下杂志落款同步 + 底部单行极细金丝剧目轨丝滑滑移
 */
(function () {
  const ACTS = [
    {
      num: 'ACT I',
      eyebrow: 'ACT I · THE AWAKENING LION',
      title: '醒狮献瑞',
      poem: '佛山南派大漆金鳞，朱砂落眉心，一醒天下春。',
    },
    {
      num: 'ACT II',
      eyebrow: 'ACT II · LACQUER & KOI',
      title: '螺钿锦鲤',
      poem: '黑漆静水嵌珠贝，双鲤穿莲动细金。',
    },
    {
      num: 'ACT III',
      eyebrow: 'ACT III · SILK OF DUNHUANG',
      title: '敦煌飞天',
      poem: '朱砂石青化长绫，盛唐矿彩凌空曼舞。',
    },
    {
      num: 'ACT IV',
      eyebrow: 'ACT IV · KINGFISHER CROWN',
      title: '点翠凤冠',
      poem: '累丝嵌珠缀翠羽，一顶瑶华照故宫。',
    },
    {
      num: 'ACT V',
      eyebrow: 'ACT V · LANTERN NIGHT',
      title: '上元灯海',
      poem: '东风夜放花千树，手书一愿入星河。',
    },
  ];

  const BLESSINGS = ['瑞气盈门', '醒狮献瑞', '万事胜意', '锦绣前程', '鸿运亨通'];
  const CROWN_NOTES = [
    '花丝镶嵌配天然翠羽，移光可见珠辉流转',
    '明清皇家礼冠工艺：累丝、点翠、嵌宝三重绝技',
    '赤金细丝盘绕成凤，珠光映翠历百年而不褪',
  ];

  const appEl = document.getElementById('cinema-app');
  const visualLayer = document.getElementById('visual-layer');
  const sceneImages = Array.from(document.querySelectorAll('.scene-image'));
  const fxCanvas = document.getElementById('fx-canvas');
  const doorsEl = document.getElementById('palace-doors');
  const doorNum = document.getElementById('door-num');
  const doorName = document.getElementById('door-name');

  const edEyebrow = document.getElementById('ed-eyebrow');
  const edTitle = document.getElementById('ed-title');
  const edPoem = document.getElementById('ed-poem');
  const railIndicator = document.getElementById('rail-indicator');
  const railItems = Array.from(document.querySelectorAll('.rail-item'));
  const actBars = Array.from(document.querySelectorAll('.act-bar'));

  const blessingSilk = document.getElementById('blessing-silk');
  const blessingText = document.getElementById('blessing-text');
  const crownNote = document.getElementById('crown-note');
  const soundBtn = document.getElementById('btn-sound');
  const soundLabel = document.getElementById('sound-label');

  const fx = new window.RuiCinemaEffects(fxCanvas);
  let activeAct = 0;
  let transitioning = false;
  let blessingIdx = 0;
  let crownIdx = 0;
  let parallax = { x: 0, y: 0, tx: 0, ty: 0 };

  function applyActState(idx) {
    const meta = ACTS[idx];
    appEl.setAttribute('data-act', String(idx));

    sceneImages.forEach((img, i) => img.classList.toggle('is-active', i === idx));
    actBars.forEach((bar) => bar.classList.toggle('is-active', Number(bar.dataset.bar) === idx));
    railItems.forEach((item) => item.classList.toggle('is-active', Number(item.dataset.act) === idx));

    if (edEyebrow) edEyebrow.textContent = meta.eyebrow;
    if (edTitle) edTitle.textContent = meta.title;
    if (edPoem) edPoem.textContent = meta.poem;
    if (railIndicator) railIndicator.style.transform = `translateX(${idx * 100}%)`;

    if (idx !== 0 && blessingSilk) {
      blessingSilk.classList.remove('is-visible');
    }

    fx.setAct(idx);
  }

  /**
   * 精修电影级「朱漆双开宫门流金转场」
   */
  function switchAct(nextIdx) {
    if (nextIdx < 0 || nextIdx >= ACTS.length || nextIdx === activeAct || transitioning) return;
    transitioning = true;

    const meta = ACTS[nextIdx];
    if (doorNum) doorNum.textContent = meta.num;
    if (doorName) doorName.textContent = meta.title;

    if (doorsEl) doorsEl.classList.add('is-closing');
    if (window.RuiSound) window.RuiSound.playChime(523.25 + nextIdx * 52);

    setTimeout(() => {
      activeAct = nextIdx;
      applyActState(activeAct);

      setTimeout(() => {
        if (doorsEl) doorsEl.classList.remove('is-closing');
        setTimeout(() => {
          transitioning = false;
        }, 460);
      }, 220);
    }, 450);
  }

  // 底部极细金丝剧目轨 & 顶部左右箭头
  railItems.forEach((item) => {
    item.addEventListener('click', () => switchAct(Number(item.dataset.act)));
  });

  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  if (prevBtn) prevBtn.addEventListener('click', () => switchAct((activeAct - 1 + ACTS.length) % ACTS.length));
  if (nextBtn) nextBtn.addEventListener('click', () => switchAct((activeAct + 1) % ACTS.length));

  // 雅乐音效开关
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const on = window.RuiSound ? window.RuiSound.toggle() : false;
      soundBtn.classList.toggle('is-on', on);
      if (soundLabel) soundLabel.textContent = on ? '雅乐 · 鸣' : '雅乐 · 静';
    });
  }

  // ---- 各幕专属极简微交互 ----
  // 幕 0：醒狮点睛吐瑞 + 三色殿堂光晕
  function triggerLionBlessing(x, y) {
    if (blessingText) blessingText.textContent = BLESSINGS[blessingIdx];
    blessingIdx = (blessingIdx + 1) % BLESSINGS.length;
    if (blessingSilk) {
      blessingSilk.classList.remove('is-visible');
      void blessingSilk.offsetWidth;
      blessingSilk.classList.add('is-visible');
    }
    fx.burstGold(x, y);
    if (window.RuiSound) window.RuiSound.playLionDrum(true);
  }

  const lionDotBtn = document.getElementById('btn-lion-dot');
  if (lionDotBtn) lionDotBtn.addEventListener('click', () => triggerLionBlessing());

  document.querySelectorAll('.swatch[data-tone]').forEach((sw) => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('.swatch[data-tone]').forEach((b) => b.classList.remove('is-active'));
      sw.classList.add('is-active');
      appEl.setAttribute('data-tone', sw.dataset.tone);
      fx.burstGold();
      if (window.RuiSound) window.RuiSound.playChime(587.33);
    });
  });

  // 幕 1：锦鲤落瓣生波
  const koiBtn = document.getElementById('btn-koi-ripple');
  if (koiBtn) {
    koiBtn.addEventListener('click', () => {
      fx.dropLotusRipple();
      if (window.RuiSound) window.RuiSound.playChime(659.25);
    });
  }

  // 幕 2：敦煌飞天起舞流金
  const silkBtn = document.getElementById('btn-silk-flourish');
  if (silkBtn) {
    silkBtn.addEventListener('click', () => {
      fx.flourishSilk();
      if (window.RuiSound) window.RuiSound.playChime(783.99);
    });
  }

  // 幕 3：点翠凤冠释光赏鉴
  const crownBtn = document.getElementById('btn-crown-glint');
  if (crownBtn) {
    crownBtn.addEventListener('click', () => {
      crownIdx = (crownIdx + 1) % CROWN_NOTES.length;
      if (crownNote) crownNote.textContent = CROWN_NOTES[crownIdx];
      fx.burstCrownGlints();
      if (window.RuiSound) window.RuiSound.playOperaGong();
    });
  }

  // 幕 4：上元灯海亲笔题字放飞天灯 + 烟火
  const wishInput = document.getElementById('wish-input');
  const wishBtn = document.getElementById('btn-wish-launch');
  const fwBtn = document.getElementById('btn-sky-firework');

  function doLaunchWish() {
    const val = wishInput ? wishInput.value : '岁岁平安';
    fx.launchWishLantern(val);
    if (window.RuiSound) window.RuiSound.playChime(523.25);
  }

  if (wishBtn) wishBtn.addEventListener('click', doLaunchWish);
  if (wishInput) {
    wishInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doLaunchWish();
    });
  }
  if (fwBtn) {
    fwBtn.addEventListener('click', () => {
      fx.burstFirework(fx.width * (0.36 + Math.random() * 0.34), fx.height * (0.2 + Math.random() * 0.24));
      if (window.RuiSound) window.RuiSound.playChime(783.99);
    });
  }

  // 画布直接交互：不同幕赋予最自然的点击响应
  fxCanvas.addEventListener('pointermove', (e) => {
    const rect = fxCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    fx.onPointerMove(x, y);
    parallax.tx = ((x / (rect.width || 1)) - 0.5) * -22;
    parallax.ty = ((y / (rect.height || 1)) - 0.5) * -14;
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

    if (activeAct === 0) {
      triggerLionBlessing(x, y);
    } else if (activeAct === 1) {
      fx.dropLotusRipple(x, y);
      if (window.RuiSound) window.RuiSound.playChime(659.25);
    } else if (activeAct === 2) {
      fx.flourishSilk();
      if (window.RuiSound) window.RuiSound.playChime(783.99);
    } else if (activeAct === 3) {
      fx.burstCrownGlints();
      if (window.RuiSound) window.RuiSound.playChime(880);
    } else if (activeAct === 4) {
      fx.burstFirework(x, y);
      if (window.RuiSound) window.RuiSound.playChime(783.99);
    }
  });

  // 键盘切幕
  window.addEventListener('keydown', (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'ArrowRight') switchAct((activeAct + 1) % ACTS.length);
    else if (e.key === 'ArrowLeft') switchAct((activeAct - 1 + ACTS.length) % ACTS.length);
    else if (/^[1-5]$/.test(e.key)) switchAct(Number(e.key) - 1);
  });

  window.addEventListener('resize', () => fx.resize());

  // 启动 60fps 电影级渲染主循环
  fx.resize();
  applyActState(0);

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // 柔滑 3D 视差空间位移 + 呼吸微动
    parallax.x += (parallax.tx - parallax.x) * 0.06;
    parallax.y += (parallax.ty - parallax.y) * 0.06;
    const driftX = Math.sin(now * 0.00035) * 4;
    const driftY = Math.cos(now * 0.00028) * 3;
    if (visualLayer) {
      visualLayer.style.transform = `translate3d(${(parallax.x + driftX).toFixed(2)}px, ${(parallax.y + driftY).toFixed(2)}px, 0)`;
    }

    fx.updateAndRender(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
