/**
 * KINETA · 动形展馆 主状态机与五幕手风琴调度引擎
 * - 100vh 横向弹簧手风琴推拉切换
 * - 按需帧率调度（仅当前激活展厅运行 60fps Canvas，切幕自动休眠）
 * - ResizeObserver 自动对齐高清画布，零拉伸闪烁
 * - 键盘 ← / → / 1-5 / Esc 极速导航
 */
(function () {
  const appEl = document.getElementById('kineta-app');
  const pillars = Array.from(document.querySelectorAll('.pillar'));
  const btnOverview = document.getElementById('btn-overview');
  const railStatusTag = document.getElementById('rail-status-tag');
  const railCounter = document.getElementById('rail-counter');

  const {
    ElasticGridEngine,
    KineticTypeEngine,
    MoireOpticsEngine,
    FlipDotEngine,
    RisoPrintEngine,
  } = window.KinetaEngines;

  const engines = [
    new ElasticGridEngine(
      document.getElementById('canvas-grid'),
      document.getElementById('grid-hud')
    ),
    new KineticTypeEngine(
      document.getElementById('canvas-type'),
      document.getElementById('type-hud'),
      document.getElementById('pillar-1')
    ),
    new MoireOpticsEngine(
      document.getElementById('canvas-moire'),
      document.getElementById('moire-hud')
    ),
    new FlipDotEngine(
      document.getElementById('canvas-flip'),
      document.getElementById('flip-hud')
    ),
    new RisoPrintEngine(
      document.getElementById('canvas-riso'),
      document.getElementById('riso-hud')
    ),
  ];

  let activeIndex = -1;
  let resizePulseTimer = null;

  function syncActiveCanvasSize() {
    if (activeIndex >= 0 && engines[activeIndex]) {
      engines[activeIndex].resize();
    }
  }

  /**
   * 展开第 index 幕展厅，其余四幕平滑收折为彩色建筑书脊
   */
  function openPillar(index) {
    if (index < 0 || index >= pillars.length) return;
    if (activeIndex === index) return;

    // 暂停旧幕引擎
    if (activeIndex >= 0 && engines[activeIndex]) {
      engines[activeIndex].stop();
    }

    activeIndex = index;
    appEl.setAttribute('data-view', 'active');
    appEl.setAttribute('data-active', String(index));

    pillars.forEach((p, idx) => {
      const isTarget = idx === index;
      p.classList.toggle('is-active', isTarget);
      p.classList.toggle('is-collapsed', !isTarget);
      const stage = p.querySelector('.pillar__stage');
      if (stage) stage.setAttribute('aria-hidden', String(!isTarget));
    });

    if (railStatusTag) railStatusTag.textContent = 'ESC';
    if (railCounter) railCounter.textContent = `0${index + 1}/05`;

    // 启动当前展厅引擎并在 640ms 弹簧过渡期持续跟踪最新画布尺寸
    engines[index].start();
    if (resizePulseTimer) clearInterval(resizePulseTimer);
    let ticks = 0;
    resizePulseTimer = setInterval(() => {
      syncActiveCanvasSize();
      ticks++;
      if (ticks > 22) {
        clearInterval(resizePulseTimer);
        resizePulseTimer = null;
      }
    }, 34);
  }

  /**
   * 回归五柱均分全景总览态
   */
  function showOverview() {
    if (activeIndex >= 0 && engines[activeIndex]) {
      engines[activeIndex].stop();
    }

    activeIndex = -1;
    appEl.setAttribute('data-view', 'overview');
    appEl.setAttribute('data-active', '-1');

    pillars.forEach((p) => {
      p.classList.remove('is-active', 'is-collapsed');
      const stage = p.querySelector('.pillar__stage');
      if (stage) stage.setAttribute('aria-hidden', 'true');
    });

    if (railStatusTag) railStatusTag.textContent = 'ALL';
    if (railCounter) railCounter.textContent = '00/05';
  }

  // 1. 点击全景立柱封面展开
  pillars.forEach((p, idx) => {
    const cover = p.querySelector('.pillar__cover');
    if (cover) {
      cover.addEventListener('click', () => openPillar(idx));
    }

    const spine = p.querySelector('.pillar__spine');
    if (spine) {
      spine.addEventListener('click', (e) => {
        e.stopPropagation();
        openPillar(idx);
      });
    }
  });

  // 2. 点击左侧书脊与顶栏「全景」按钮返回五柱总览
  if (btnOverview) {
    btnOverview.addEventListener('click', () => {
      if (activeIndex === -1) {
        openPillar(0);
      } else {
        showOverview();
      }
    });
  }

  document.querySelectorAll('[data-action="overview"]').forEach((btn) => {
    btn.addEventListener('click', () => showOverview());
  });

  // 3. 键盘极速切幕导航（输入词组时自动忽略）
  window.addEventListener('keydown', (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      if (e.key === 'Escape') document.activeElement.blur();
      return;
    }

    if (e.key === 'Escape') {
      showOverview();
    } else if (e.key === 'ArrowRight') {
      const next = activeIndex === -1 ? 0 : (activeIndex + 1) % pillars.length;
      openPillar(next);
    } else if (e.key === 'ArrowLeft') {
      const prev = activeIndex === -1 ? pillars.length - 1 : (activeIndex - 1 + pillars.length) % pillars.length;
      openPillar(prev);
    } else if (/^[1-5]$/.test(e.key)) {
      openPillar(Number(e.key) - 1);
    }
  });

  // 4. 自动响应容器、窗口缩放与语言切换重排
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => syncActiveCanvasSize());
    document.querySelectorAll('.stage-canvas-wrap').forEach((wrap) => ro.observe(wrap));
  }
  window.addEventListener('resize', syncActiveCanvasSize);
  if (window.KinetaI18n && typeof window.KinetaI18n.onChange === 'function') {
    window.KinetaI18n.onChange(() => syncActiveCanvasSize());
  }
})();
