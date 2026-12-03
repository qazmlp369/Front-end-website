/**
 * PIXEL ATELIER · 像素工坊 — 首屏可玩像素微缩天台引擎 (Playable Pixel Diorama)
 * 分辨率：320×200 原生低分辨率像素画布，整数倍清晰放大渲染。
 * 支持：键盘(← → / A D / Space / ↑)与鼠标点击移动跳跃、顶开问号箱彩蛋、收集星尘、
 * 昼夜天空切换、点击天空释放像素烟花，以及将用户在 16×16 画板绘制的图案实时变成跟随宠物！
 */

import { sfx } from './sfx.js';
import { t } from './i18n.js';

const W = 320;
const H = 200;
const GROUND_Y = 160;

const MYSTERY_QUOTE_KEYS = [
  'diorama.quote.0',
  'diorama.quote.1',
  'diorama.quote.2',
  'diorama.quote.3',
  'diorama.quote.4',
];

const SKY_THEMES = {
  sunny: {
    day: { top: '#7EB9DF', mid: '#B9DFF0', low: '#F8DFB4', cloud: '#FFFDF6', cloudShade: '#DCEAF2', star: null },
    night: { top: '#181834', mid: '#2B2552', low: '#5B406C', cloud: '#494270', cloudShade: '#342D57', star: '#FFE588' },
    brick: '#C46844',
    brickDark: '#8F4229',
    roofTop: '#EFE4CA',
    roofTrim: '#2B211E',
    houseWall: '#F6EBD4',
    houseRoof: '#D65A38',
    windowLit: '#FFD466',
    tree: '#4E8C5C',
    treeHi: '#74B57E',
    trunk: '#6B442A',
    accent: '#E06A3B',
  },
  midnight: {
    day: { top: '#2E2A5C', mid: '#594885', low: '#C97B9D', cloud: '#F3DCEB', cloudShade: '#B69BC7', star: '#FFE28A' },
    night: { top: '#0D0B1A', mid: '#1B1638', low: '#34265E', cloud: '#352B60', cloudShade: '#211B42', star: '#5CE1E6' },
    brick: '#453A6E',
    brickDark: '#2A224A',
    roofTop: '#362F5C',
    roofTrim: '#E7DDF8',
    houseWall: '#2C264E',
    houseRoof: '#FF6B9D',
    windowLit: '#FFD166',
    tree: '#3B9C9C',
    treeHi: '#5CE1E6',
    trunk: '#52437A',
    accent: '#FF6B9D',
  },
  dmg: {
    day: { top: '#C7DE9F', mid: '#DCECC0', low: '#EBF5D7', cloud: '#F3FAD9', cloudShade: '#B5D088', star: null },
    night: { top: '#0F380F', mid: '#235023', low: '#3E6F36', cloud: '#6E9828', cloudShade: '#306230', star: '#EBF5D7' },
    brick: '#306230',
    brickDark: '#0F380F',
    roofTop: '#B5D088',
    roofTrim: '#0F380F',
    houseWall: '#DCECC0',
    houseRoof: '#306230',
    windowLit: '#EBF5D7',
    tree: '#306230',
    treeHi: '#6E9828',
    trunk: '#0F380F',
    accent: '#306230',
  },
};

export class PixelDiorama {
  constructor(canvas, { onStarCollect, onDialogue } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx.imageSmoothingEnabled = false;

    this.onStarCollect = onStarCollect;
    this.onDialogue = onDialogue;
    this.lastDialogueKey = 'diorama.dialogue.default';

    this.cartridge = 'sunny';
    this.isNight = false;
    this.tick = 0;

    // 玩家小人状态
    this.player = {
      x: 78,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      targetX: null,
      walkPhase: 0,
    };

    // 跟随精灵宠物（默认小星灵，可被画板作品替换）
    this.petGrid = null;
    this.pet = { x: 54, y: GROUND_Y - 22 };

    // 3 个可顶开的问号箱
    this.boxes = [
      { x: 118, y: 114, bump: 0, quoteIdx: 0 },
      { x: 174, y: 108, bump: 0, quoteIdx: 1 },
      { x: 230, y: 114, bump: 0, quoteIdx: 2 },
    ];
    this.quoteCursor = 0;

    // 浮空星尘
    this.stars = [
      { x: 146, y: 132, collected: false, respawn: 0 },
      { x: 202, y: 126, collected: false, respawn: 0 },
      { x: 268, y: 136, collected: false, respawn: 0 },
    ];

    // 云朵与烟花粒子
    this.clouds = [
      { x: 34, y: 30, w: 34, speed: 0.14 },
      { x: 152, y: 20, w: 44, speed: 0.1 },
      { x: 256, y: 38, w: 28, speed: 0.17 },
    ];
    this.particles = [];
    this.keys = { left: false, right: false };

    this.bindEvents();
    this.loop();
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = true;
        this.player.targetX = null;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = true;
        this.player.targetX = null;
      } else if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') && this.isInView()) {
        if (e.key === ' ') e.preventDefault();
        this.jump();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.keys.right = false;
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const cx = Math.round(((e.clientX - rect.left) / rect.width) * W);
      const cy = Math.round(((e.clientY - rect.top) / rect.height) * H);

      // 点高空放像素烟花
      if (cy < 92) {
        this.spawnFirework(cx, cy);
        sfx.playStar();
        this.emitDialogue('diorama.dialogue.firework');
        return;
      }

      // 点地面/问号箱附近则引导角色跑过去并起跳
      this.player.targetX = Math.max(20, Math.min(W - 22, cx));
      if (cy < GROUND_Y - 14 || Math.abs(cx - this.player.x) < 28) {
        this.jump();
      }
    });
  }

  emitDialogue(key) {
    this.lastDialogueKey = key;
    this.onDialogue?.(t(key));
  }

  refreshLanguage() {
    this.onDialogue?.(t(this.lastDialogueKey));
  }

  isInView() {
    const rect = this.canvas.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  }

  setCartridge(name) {
    this.cartridge = SKY_THEMES[name] ? name : 'sunny';
  }

  toggleSky() {
    this.isNight = !this.isNight;
    sfx.playSwitch();
    this.emitDialogue(this.isNight ? 'diorama.dialogue.night' : 'diorama.dialogue.day');
    return this.isNight;
  }

  setCustomPet(grid16x16) {
    this.petGrid = grid16x16;
    this.spawnFirework(Math.round(this.pet.x), Math.round(this.pet.y));
    this.emitDialogue('diorama.dialogue.pet');
  }

  jump() {
    if (!this.player.onGround) return;
    this.player.vy = -4.65;
    this.player.onGround = false;
    sfx.playJump();
  }

  spawnFirework(x, y) {
    const colors = ['#FFD166', '#FF6B9D', '#5CE1E6', '#FFFDF7', '#E06A3B'];
    for (let i = 0; i < 16; i++) {
      const angle = (Math.PI * 2 * i) / 16;
      const spd = 0.8 + Math.random() * 1.4;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 0.5,
        life: 32 + Math.floor(Math.random() * 14),
        color: colors[i % colors.length],
        size: i % 3 === 0 ? 3 : 2,
      });
    }
  }

  update() {
    this.tick++;

    // 云朵缓慢移动
    for (const c of this.clouds) {
      c.x += c.speed;
      if (c.x > W + 24) c.x = -c.w - 16;
    }

    // 玩家水平移动
    const speed = 1.65;
    if (this.keys.left) {
      this.player.vx = -speed;
      this.player.facing = -1;
    } else if (this.keys.right) {
      this.player.vx = speed;
      this.player.facing = 1;
    } else if (this.player.targetX !== null) {
      const diff = this.player.targetX - this.player.x;
      if (Math.abs(diff) <= 2.5) {
        this.player.targetX = null;
        this.player.vx = 0;
      } else {
        this.player.vx = Math.sign(diff) * speed;
        this.player.facing = Math.sign(diff);
      }
    } else {
      this.player.vx *= 0.72;
      if (Math.abs(this.player.vx) < 0.08) this.player.vx = 0;
    }

    this.player.x = Math.max(16, Math.min(W - 18, this.player.x + this.player.vx));
    if (Math.abs(this.player.vx) > 0.2 && this.player.onGround) {
      this.player.walkPhase += 0.22;
    }

    // 重力与跳跃
    this.player.vy += 0.23;
    this.player.y += this.player.vy;
    if (this.player.y >= GROUND_Y) {
      this.player.y = GROUND_Y;
      this.player.vy = 0;
      this.player.onGround = true;
    }

    // 顶开问号箱检测
    for (const box of this.boxes) {
      if (box.bump > 0) box.bump -= 0.7;
      const hitX = Math.abs(this.player.x - (box.x + 8)) < 12;
      const headY = this.player.y - 18;
      if (this.player.vy < 0 && hitX && headY <= box.y + 16 && headY >= box.y + 6) {
        this.player.vy = 0.6;
        box.bump = 5;
        sfx.playMystery();
        this.spawnFirework(box.x + 8, box.y - 4);
        const key = MYSTERY_QUOTE_KEYS[this.quoteCursor % MYSTERY_QUOTE_KEYS.length];
        this.quoteCursor++;
        this.emitDialogue(key);
        this.onStarCollect?.(1);
      }
    }

    // 收集星尘检测与重生
    for (const st of this.stars) {
      if (st.collected) {
        st.respawn--;
        if (st.respawn <= 0) st.collected = false;
        continue;
      }
      const dist = Math.hypot(this.player.x - st.x, this.player.y - 10 - st.y);
      if (dist < 14) {
        st.collected = true;
        st.respawn = 260;
        sfx.playStar();
        this.spawnFirework(st.x, st.y);
        this.onStarCollect?.(1);
      }
    }

    // 宠物平滑缓动跟随
    const desiredPetX = this.player.x - this.player.facing * 24;
    const desiredPetY = this.player.y - 24 + Math.sin(this.tick * 0.08) * 4;
    this.pet.x += (desiredPetX - this.pet.x) * 0.075;
    this.pet.y += (desiredPetY - this.pet.y) * 0.09;

    // 粒子更新
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.life--;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  drawSky(theme) {
    const ctx = this.ctx;
    const sky = this.isNight ? theme.night : theme.day;

    // 三段式阶梯复古像素天空
    ctx.fillStyle = sky.top;
    ctx.fillRect(0, 0, W, 56);
    ctx.fillStyle = sky.mid;
    ctx.fillRect(0, 56, W, 56);
    ctx.fillStyle = sky.low;
    ctx.fillRect(0, 112, W, GROUND_Y - 112);

    // 像素太阳或月亮
    if (this.isNight) {
      ctx.fillStyle = '#FFF5CC';
      ctx.fillRect(268, 22, 16, 16);
      ctx.fillStyle = sky.top;
      ctx.fillRect(274, 22, 10, 10);
    } else {
      ctx.fillStyle = '#FFE48E';
      ctx.fillRect(264, 20, 18, 18);
      ctx.fillStyle = '#FFF7D6';
      ctx.fillRect(267, 23, 12, 12);
    }

    // 闪烁星星
    if (sky.star) {
      ctx.fillStyle = sky.star;
      const starCoords = [
        [24, 18], [68, 34], [116, 14], [186, 26], [228, 16], [296, 44], [48, 54], [212, 48],
      ];
      starCoords.forEach(([sx, sy], i) => {
        if ((Math.floor(this.tick / 20) + i) % 3 !== 0) {
          ctx.fillRect(sx, sy, 2, 2);
        }
      });
    }

    // 像素云朵
    for (const c of this.clouds) {
      const cx = Math.floor(c.x);
      const cy = Math.floor(c.y);
      ctx.fillStyle = sky.cloudShade;
      ctx.fillRect(cx + 2, cy + 7, c.w - 4, 5);
      ctx.fillStyle = sky.cloud;
      ctx.fillRect(cx, cy + 4, c.w, 6);
      ctx.fillRect(cx + 6, cy, c.w - 14, 6);
    }
  }

  drawScenery(theme) {
    const ctx = this.ctx;

    // 远景像素建筑剪影
    ctx.fillStyle = this.isNight ? 'rgba(14, 12, 28, 0.45)' : 'rgba(43, 33, 30, 0.12)';
    ctx.fillRect(0, 134, 42, 26);
    ctx.fillRect(10, 126, 20, 10);
    ctx.fillRect(284, 128, 36, 32);

    // 左侧温馨像素小屋（工坊入口）
    ctx.fillStyle = theme.houseWall;
    ctx.fillRect(14, 118, 50, 42);
    ctx.fillStyle = theme.roofTrim;
    ctx.fillRect(14, 118, 50, 2);
    ctx.fillRect(14, 118, 2, 42);
    ctx.fillRect(62, 118, 2, 42);

    // 三角斜屋顶
    ctx.fillStyle = theme.houseRoof;
    ctx.fillRect(10, 112, 58, 7);
    ctx.fillRect(16, 106, 46, 6);
    ctx.fillRect(24, 101, 30, 5);

    // 发光暖窗 + 小门
    ctx.fillStyle = theme.roofTrim;
    ctx.fillRect(22, 128, 14, 14);
    ctx.fillStyle = theme.windowLit;
    ctx.fillRect(24, 130, 10, 10);
    ctx.fillStyle = theme.roofTrim;
    ctx.fillRect(28, 130, 2, 10);
    ctx.fillRect(24, 134, 10, 2);

    ctx.fillStyle = theme.brickDark;
    ctx.fillRect(42, 138, 14, 22);
    ctx.fillStyle = theme.windowLit;
    ctx.fillRect(52, 148, 2, 2);

    // 右侧像素大盆栽小树与打盹橘猫
    ctx.fillStyle = theme.trunk;
    ctx.fillRect(286, 142, 6, 18);
    ctx.fillStyle = theme.tree;
    ctx.fillRect(276, 122, 26, 20);
    ctx.fillRect(280, 116, 18, 8);
    ctx.fillStyle = theme.treeHi;
    ctx.fillRect(280, 120, 10, 8);

    // 眨眼的像素小橘猫
    const blink = this.tick % 140 > 130;
    ctx.fillStyle = '#E8924C';
    ctx.fillRect(262, 152, 10, 8);
    ctx.fillRect(262, 149, 3, 3);
    ctx.fillRect(269, 149, 3, 3);
    ctx.fillRect(272, 154, 4, 2);
    ctx.fillStyle = '#2B211E';
    if (!blink) {
      ctx.fillRect(264, 154, 2, 2);
      ctx.fillRect(268, 154, 2, 2);
    } else {
      ctx.fillRect(264, 155, 2, 1);
      ctx.fillRect(268, 155, 2, 1);
    }

    // 地面天台与复古红砖层
    ctx.fillStyle = theme.roofTrim;
    ctx.fillRect(0, GROUND_Y, W, 2);
    ctx.fillStyle = theme.roofTop;
    ctx.fillRect(0, GROUND_Y + 2, W, 6);
    ctx.fillStyle = theme.roofTrim;
    ctx.fillRect(0, GROUND_Y + 8, W, 2);

    ctx.fillStyle = theme.brick;
    ctx.fillRect(0, GROUND_Y + 10, W, H - GROUND_Y - 10);
    ctx.fillStyle = theme.brickDark;
    for (let y = GROUND_Y + 16; y < H; y += 10) {
      ctx.fillRect(0, y, W, 2);
      const offset = ((y / 10) | 0) % 2 === 0 ? 0 : 12;
      for (let x = offset; x < W; x += 24) {
        ctx.fillRect(x, y - 8, 2, 8);
      }
    }
  }

  drawBoxesAndStars(theme) {
    const ctx = this.ctx;

    // 问号箱
    for (const box of this.boxes) {
      const by = Math.round(box.y - box.bump);
      ctx.fillStyle = theme.roofTrim;
      ctx.fillRect(box.x, by, 16, 16);
      ctx.fillStyle = '#F2B84B';
      ctx.fillRect(box.x + 2, by + 2, 12, 12);
      ctx.fillStyle = '#FFF5CE';
      ctx.fillRect(box.x + 2, by + 2, 12, 2);
      // 问号像素
      ctx.fillStyle = theme.roofTrim;
      ctx.fillRect(box.x + 6, by + 5, 4, 2);
      ctx.fillRect(box.x + 9, by + 6, 2, 3);
      ctx.fillRect(box.x + 7, by + 8, 3, 2);
      ctx.fillRect(box.x + 7, by + 11, 2, 2);
    }

    // 旋转浮空星尘
    for (const st of this.stars) {
      if (st.collected) continue;
      const sy = Math.round(st.y + Math.sin(this.tick * 0.09 + st.x) * 3);
      ctx.fillStyle = '#FFD166';
      ctx.fillRect(st.x - 1, sy - 4, 2, 8);
      ctx.fillRect(st.x - 4, sy - 1, 8, 2);
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(st.x - 1, sy - 1, 2, 2);
    }
  }

  drawPlayer(theme) {
    const ctx = this.ctx;
    const x = Math.round(this.player.x);
    const y = Math.round(this.player.y);
    const step = this.player.onGround && Math.abs(this.player.vx) > 0.2 ? Math.sin(this.player.walkPhase) * 2 : 0;

    // 地面投影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(x - 6, GROUND_Y - 1, 12, 2);

    // 腿
    ctx.fillStyle = '#2B211E';
    ctx.fillRect(x - 4, y - 5 + (step > 0 ? -1 : 0), 3, 5);
    ctx.fillRect(x + 1, y - 5 + (step < 0 ? -1 : 0), 3, 5);

    // 身体（小工坊围裙外套）
    ctx.fillStyle = theme.accent;
    ctx.fillRect(x - 5, y - 13, 10, 8);
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(x - 2, y - 12, 4, 6);

    // 头部与小贝雷帽
    ctx.fillStyle = '#F7D5B3';
    ctx.fillRect(x - 5, y - 21, 10, 8);
    ctx.fillStyle = '#2B211E';
    ctx.fillRect(x - 6, y - 24, 12, 4);
    ctx.fillRect(x - 4, y - 26, 8, 2);

    // 朝向眼睛
    const eyeShift = this.player.facing > 0 ? 1 : -2;
    ctx.fillStyle = '#2B211E';
    ctx.fillRect(x + eyeShift - 1, y - 18, 2, 2);
    ctx.fillRect(x + eyeShift + 2, y - 18, 2, 2);
  }

  drawPet() {
    const ctx = this.ctx;
    const px = Math.round(this.pet.x);
    const py = Math.round(this.pet.y);

    if (this.petGrid) {
      // 将用户的 16×16 画板作品以 1px/格渲染为跟随精灵
      const ox = px - 8;
      const oy = py - 8;
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < 16; c++) {
          const color = this.petGrid[r * 16 + c];
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(ox + c, oy + r, 1, 1);
          }
        }
      }
    } else {
      // 默认小星尘精灵
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(px - 4, py - 4, 8, 8);
      ctx.fillStyle = '#FFD166';
      ctx.fillRect(px - 3, py - 3, 6, 6);
      ctx.fillStyle = '#2B211E';
      ctx.fillRect(px - 2, py - 1, 1, 2);
      ctx.fillRect(px + 1, py - 1, 1, 2);
    }
  }

  drawParticles() {
    const ctx = this.ctx;
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
  }

  render() {
    const theme = SKY_THEMES[this.cartridge] || SKY_THEMES.sunny;
    this.drawSky(theme);
    this.drawScenery(theme);
    this.drawBoxesAndStars(theme);
    this.drawPet();
    this.drawPlayer(theme);
    this.drawParticles();
  }

  loop() {
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }
}
