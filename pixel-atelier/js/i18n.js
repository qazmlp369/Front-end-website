/**
 * PIXEL ATELIER · 像素工坊 — 零依赖自包含中英双语国际化引擎 (i18n)
 * 语言检测优先级：
 *   1. URL 参数 ?lang=en 或 ?lang=zh（不区分大小写，合法时同步写入 localStorage('archive-lang')）
 *   2. localStorage.getItem('archive-lang')（'en' 或 'zh'）
 *   3. navigator.language || navigator.userLanguage || 'en'（仅 zh* 为 'zh'，其余默认 'en'）
 */

const STORAGE_KEY = 'archive-lang';

export const TRANSLATIONS = {
  zh: {
    'meta.title': 'PIXEL ATELIER · 像素工坊 199X',
    'meta.description':
      'PIXEL ATELIER · 像素工坊 — 一座可玩、可画、可听、可游逛的现代高审美像素风交互游乐场。',

    // 顶部 HUD
    'logo.aria': 'PIXEL ATELIER 像素工坊首页',
    'logo.sub': '像素工坊 · 199X',
    'nav.aria': '主导航',
    'nav.rooftop': '天台游乐场',
    'nav.editor': '像素画板',
    'nav.gallery': '像素画廊',
    'nav.musicbox': '8-bit 音乐盒',
    'nav.postbox': '像素邮筒',
    'star.title': '在天台收集的像素星尘数',
    'cartridge.groupAria': '切换游戏卡带配色',
    'cartridge.sunny': '暖阳',
    'cartridge.sunnyTitle': '暖阳微光卡带',
    'cartridge.midnight': '午夜',
    'cartridge.midnightTitle': '午夜街机卡带',
    'cartridge.dmg': '掌机',
    'cartridge.dmgTitle': '初代掌机青绿卡带',
    'sfx.aria': '开关 8-bit 音效',
    'sfx.on': '♪ SFX ON',
    'sfx.off': '× SFX OFF',
    'toast.cartridge': '已插入卡带 · {label}',
    'toast.sfxOn': '8-bit 复古音效已开启',
    'toast.sfxOff': '已切换为静音模式',
    'toast.langSwitched': '已切换至中文',

    // Section 1 · 首屏天台
    'hero.aria': '交互像素天台序幕',
    'hero.titleHtml': '把想象力，装进<br />一格格<span class="hero-copy__highlight">会呼吸的像素</span>',
    'hero.desc':
      '这不是一张静态复古海报，而是一座真正活着的微缩像素游乐场。你可以在右侧操控角色跳跃收集星尘，在下方亲手绘制专属精灵派往天台同行，甚至用五声音阶编一首 8-bit 小曲。',
    'hero.ctaDraw': '✎ 去画一只专属像素精灵',
    'hero.ctaMusic': '♪ 弹一首 8-bit 旋律',
    'hero.keyMove': '<kbd class="kbd">←</kbd><kbd class="kbd">→</kbd> 走动',
    'hero.keyJump': '<kbd class="kbd">SPACE</kbd> 跳跃顶箱',
    'hero.keyClick': '<kbd class="kbd">CLICK</kbd> 点地寻路 · 点天空放烟花',
    'diorama.jumpBtn': '▲ 跳跃',
    'diorama.skyToNight': '☾ 切换星夜',
    'diorama.skyToDay': '☀ 切回晴昼',
    'diorama.screenTitle': '点击天台让角色跑动跳跃，点击高空放像素烟花',
    'diorama.dialogue.default': '试试点击问号箱让小人跳起来顶开彩蛋，或点击高空放一朵像素烟花！',
    'diorama.dialogue.firework': '你在像素天台的上空点亮了一朵复古烟花！',
    'diorama.dialogue.night': '天台已切换至星夜灯火模式。',
    'diorama.dialogue.day': '清晨阳光重新洒满像素天台！',
    'diorama.dialogue.pet': '你的专属像素精灵已降临天台，正跟着主角一起漫步！',
    'diorama.quote.0': '灵感箱 #01：好的像素风不在像素多少，而在克制配色与轮廓清晰。',
    'diorama.quote.1': '灵感箱 #02：去下面画板画一只小精灵，点击「派往首屏同行」它会来找你！',
    'diorama.quote.2': '灵感箱 #03：试试右上角的 3 枚游戏卡带，每张卡带都会重塑整站氛围。',
    'diorama.quote.3': '灵感箱 #04：点亮几个五声音阶格子，口袋音乐盒怎么点都好听！',
    'diorama.quote.4': '灵感箱 #05：点击这片天空的任意高处，可以放出一朵复古像素烟花。',

    // Section 2 · 16×16 像素画板
    'editor.aria': '16乘16像素画板工坊',
    'editor.titleHtml': '像素画板工坊 <span class="section-title__en">16×16 SPRITE MAKER</span>',
    'editor.desc':
      '自由涂鸦或一键载入预设图案，点「派往首屏同行」即可把你的画作变成跟随天台主角漫步的像素小精灵，也可直接导出高清 PNG。',
    'editor.tool.draw': '画笔',
    'editor.tool.erase': '橡皮',
    'editor.tool.pick': '吸管',
    'editor.tool.mirror': '镜像',
    'editor.tool.undo': '撤销',
    'editor.tool.clear': '清空',
    'editor.gridAria': '16乘16可绘制像素网格',
    'editor.paletteLabel': '复古 12 色调色盘',
    'editor.presetsLabel': '一键灵感模板（点一下即刻成图）',
    'editor.preset.cat': '小橘猫',
    'editor.preset.coffee': '热咖啡',
    'editor.preset.rocket': '像素火箭',
    'editor.preset.heart': '红心宝石',
    'editor.syncLabel': '精灵实时预览与联动',
    'editor.sendPet': '★ 派往首屏天台同行',
    'editor.exportPng': '↓ 导出 512px 高清 PNG',
    'editor.toast.pick': '已吸取色值 {hex}',
    'editor.toast.export': '已导出 512×512 高清无锯齿 PNG 像素作品！',
    'editor.toast.mirrorOn': '已开启左右镜像对称绘制',
    'editor.toast.mirrorOff': '已关闭镜像对称',
    'editor.toast.clear': '画布已清空',
    'editor.toast.preset': '已载入像素模板 · {name}',
    'editor.toast.sent': '已派往首屏天台！快回到顶部看你的专属精灵跟着跑吧',
    'editor.color.0': '深可可黑',
    'editor.color.1': '奶油白',
    'editor.color.2': '暖陶橘',
    'editor.color.3': '暖阳黄',
    'editor.color.4': '苔藓绿',
    'editor.color.5': '晴空蓝',
    'editor.color.6': '樱花粉',
    'editor.color.7': '星云紫',
    'editor.color.8': '薄荷青',
    'editor.color.9': '复古红',
    'editor.color.10': '温暖浅棕',
    'editor.color.11': '暖石灰',

    // Section 3 · 精细像素画廊 & JRPG 弹窗
    'gallery.aria': '现代精细像素艺术画廊',
    'gallery.titleHtml': '微缩像素画廊 <span class="section-title__en">PIXEL GALLERY</span>',
    'gallery.desc':
      '三幅风格统一的现代精细像素艺术插画（晨昏、自然、星海三联展）。点击任意画作即可弹出 JRPG 复古打字机展签，阅读背后的像素世界观故事。',
    'gallery.cta': '▶ 查看 JRPG 展签',
    'art.study.alt': '暖灯浮空像素书房插画',
    'art.study.code': 'ART 01 / 浮空书房',
    'art.study.title': '暖灯与落日云海书桌',
    'art.study.desc': '复古显像管微光与热咖啡蒸汽交织，俯瞰金色夕阳云海的微缩灵感工作室。',
    'art.study.speaker': '策展小精灵 · PIXEL CURATOR',
    'art.study.story':
      '夕阳把窗外的积云染成琥珀色，复古米白显像管屏幕微微发光，桌角的热咖啡正冒着三格像素高的蒸汽。这里是我们构思一切数字玩具的起点——温暖、安静，而且永远留有一盏不灭的台灯。',
    'art.greenhouse.alt': '玻璃蒸汽像素温室插画',
    'art.greenhouse.code': 'ART 02 / 植物温室',
    'art.greenhouse.title': '玻璃穹顶下的慢时光',
    'art.greenhouse.desc': '晨光斜洒维多利亚铁艺玻璃温室，陶盆蕨类、金色浮尘与打盹小猫定格宁静绿意。',
    'art.greenhouse.speaker': '温室园丁 · BOTANIST',
    'art.greenhouse.story':
      '晨光斜穿过铁艺玻璃窗格，陶土花盆与蕨类叶片被细密的像素颗粒一一勾勒，藤椅上还蜷着一只午睡小猫。好的交互设计就像照料温室：克制修剪多余枝节，让阳光与呼吸感自然洒进每一个角落。',
    'art.station.alt': '银河月台像素列车插画',
    'art.station.code': 'ART 03 / 银河月台',
    'art.station.title': '驶向暮色云海的列车',
    'art.station.desc': '悬于星夜霞云之上的木质复古月台，青色亮灯电车正静候下一段创意旅程。',
    'art.station.speaker': '月台列车长 · CONDUCTOR',
    'art.station.story':
      '当木质月台浮在淡紫暮云之上，青色复古电车亮起温暖车窗灯火。下一站通往哪里？也许是你的第一款真实产品，也许是一场刚萌芽的创意实验——列车随时为你停靠。',
    'jrpg.close': '× 关闭',
    'jrpg.closeAria': '关闭展签',
    'jrpg.imgAlt': '像素艺术插画详情',
    'jrpg.like': '♥ 点亮爱心',
    'jrpg.likeCount': '♥ 点亮爱心 ({count})',
    'jrpg.prev': '← 上一幅',
    'jrpg.next': '下一幅 →',

    // Section 4 · 口袋 8-bit 音乐盒
    'musicbox.aria': '8位像素音乐盒',
    'musicbox.titleHtml': '口袋 8-bit 音乐盒 <span class="section-title__en">SEQUENCER</span>',
    'musicbox.desc':
      '基于浏览器原生 Web Audio 实时合成。采用和谐五声音阶，无论怎么点亮格子都能奏出清脆治愈的复古电子旋律。',
    'seq.play': '▶ PLAY 演奏',
    'seq.stop': '■ STOP 停止',
    'seq.preset.breeze': '午后晴风',
    'seq.preset.train': '星空电车',
    'seq.random': '随机灵感',
    'seq.clear': '清空',
    'seq.gridAria': '8步五声音阶音序器',
    'seq.note.0': 'C5 高音',
    'seq.note.1': 'A4 清亮',
    'seq.note.2': 'G4 柔和',
    'seq.note.3': 'E4 中音',
    'seq.note.4': 'C4 低音',
    'seq.padAria': '{note} 第 {step} 拍',
    'seq.toast.preset': '已载入预编旋律 · {name}',
    'seq.toast.random': '已随机生成一段五声音阶像素旋律！',

    // Section 5 · 像素邮筒与留言墙
    'postbox.aria': '像素邮筒与留言贴纸墙',
    'postbox.titleHtml': '像素邮筒与留言墙 <span class="section-title__en">GUESTBOOK</span>',
    'postbox.desc':
      '逛完像素工坊，不妨留下一枚复古便利贴。留言会自动保存在本地浏览器中，刷新页面依然保留。',
    'postbox.nameLabel': '你的像素昵称',
    'postbox.namePlaceholder': '例如：像素旅人 / Player 01',
    'postbox.msgLabel': '想投递的一句话',
    'postbox.msgPlaceholder': '写下你的奇思妙想，或打个招呼吧...',
    'postbox.status.ready': '准备就绪 · 点击投递贴上留言墙',
    'postbox.status.empty': '请先写下一句像素留言再投递！',
    'postbox.status.sent': '信封已飞入邮筒并贴至右侧留言墙！',
    'postbox.submit': '✉ 投递像素信封',
    'postbox.anon': '匿名像素旅人',
    'postbox.toast.sent': '已投递像素信封 · 来自 {author}',
    'postbox.note.n1.author': '工坊主理人',
    'postbox.note.n1.text': '欢迎来到像素工坊！试试顶开首屏的问号箱，或者在画板画一只小精灵派到天台上。',
    'postbox.note.n2.author': '橘猫 02',
    'postbox.note.n2.text': '五声音阶音乐盒怎么点都好听，把卡带切换到「午夜街机」配着听更有感觉！',
    'postbox.note.n3.author': '星海旅人',
    'postbox.note.n3.text': '把刚画好的复古咖啡杯导出成高清 PNG 当头像啦，锯齿边缘干净利落！',
    'postbox.note.n4.author': '掌机玩家',
    'postbox.note.n4.text': '居然还内置了经典 DMG 青绿卡带配色，一秒回到童年掌机时光。',

    // 页脚
    'footer.copy': '© 2026 PIXEL ATELIER · 像素工坊 199X',
    'footer.backTop': '↑ 返回天台',
  },

  en: {
    'meta.title': 'PIXEL ATELIER · Interactive Pixel Playground 199X',
    'meta.description':
      'PIXEL ATELIER — A playable, drawable, and musical modern pixel-art playground crafted in pure HTML, CSS, and JavaScript.',

    // Top HUD
    'logo.aria': 'PIXEL ATELIER Home',
    'logo.sub': 'PIXEL WORKSHOP · 199X',
    'nav.aria': 'Primary Navigation',
    'nav.rooftop': 'Rooftop',
    'nav.editor': 'Studio',
    'nav.gallery': 'Gallery',
    'nav.musicbox': 'Chiptune',
    'nav.postbox': 'Postbox',
    'star.title': 'Stardust collected on the rooftop',
    'cartridge.groupAria': 'Switch cartridge color theme',
    'cartridge.sunny': 'Sunny',
    'cartridge.sunnyTitle': 'Sunny Cozy Cartridge',
    'cartridge.midnight': 'Midnight',
    'cartridge.midnightTitle': 'Midnight Arcade Cartridge',
    'cartridge.dmg': 'DMG',
    'cartridge.dmgTitle': 'Classic Pocket DMG Cartridge',
    'sfx.aria': 'Toggle 8-bit sound effects',
    'sfx.on': '♪ SFX ON',
    'sfx.off': '× SFX OFF',
    'toast.cartridge': 'Cartridge loaded · {label}',
    'toast.sfxOn': '8-bit retro SFX enabled',
    'toast.sfxOff': 'Muted — silent mode on',
    'toast.langSwitched': 'Switched to English',

    // Section 1 · Playable Rooftop
    'hero.aria': 'Interactive Pixel Rooftop Stage',
    'hero.titleHtml': 'Pack imagination<br />into <span class="hero-copy__highlight">living pixels</span>',
    'hero.desc':
      'Not a static retro poster, but a miniature pixel playground that truly comes alive. Run and jump across the rooftop to gather stardust, paint a companion sprite to walk beside you, and compose an 8-bit pentatonic tune.',
    'hero.ctaDraw': '✎ Draw Your Sprite',
    'hero.ctaMusic': '♪ Play 8-bit Chiptune',
    'hero.keyMove': '<kbd class="kbd">←</kbd><kbd class="kbd">→</kbd> Move',
    'hero.keyJump': '<kbd class="kbd">SPACE</kbd> Jump &amp; Hit',
    'hero.keyClick': '<kbd class="kbd">CLICK</kbd> Walk Rooftop · Launch Fireworks',
    'diorama.jumpBtn': '▲ Jump',
    'diorama.skyToNight': '☾ Starry Night',
    'diorama.skyToDay': '☀ Sunny Day',
    'diorama.screenTitle': 'Click the rooftop to run & jump, or click the sky for pixel fireworks',
    'diorama.dialogue.default':
      'Jump into a [?] block for a hidden note, or click the sky to launch pixel fireworks!',
    'diorama.dialogue.firework': 'You lit up a burst of retro pixel fireworks over the rooftop!',
    'diorama.dialogue.night': 'Switched the rooftop to Starry Night mode.',
    'diorama.dialogue.day': 'Morning sunlight returns across the pixel rooftop!',
    'diorama.dialogue.pet': 'Your custom sprite has landed on the rooftop and is floating right beside you!',
    'diorama.quote.0':
      'Block #01: Great pixel art isn’t about resolution — it’s about disciplined palettes and crisp silhouettes.',
    'diorama.quote.1':
      'Block #02: Paint a companion in the Studio below and hit “Send to Rooftop” to summon it here!',
    'diorama.quote.2':
      'Block #03: Swap the 3 cartridges in the HUD to transform the palette of the entire atelier.',
    'diorama.quote.3':
      'Block #04: Light up any pads on the pentatonic chiptune box — every combo sounds cozy!',
    'diorama.quote.4':
      'Block #05: Click anywhere high in the sky to burst a cluster of retro pixel fireworks.',

    // Section 2 · 16×16 Pixel Studio
    'editor.aria': '16 by 16 Pixel Sprite Studio',
    'editor.titleHtml': 'Pixel Sprite Studio <span class="section-title__en">16×16 MAKER</span>',
    'editor.desc':
      'Sketch freely or load a preset sprite. Hit “Send to Rooftop” to summon your creation as a floating rooftop companion, or export a crisp HD PNG.',
    'editor.tool.draw': 'Draw',
    'editor.tool.erase': 'Erase',
    'editor.tool.pick': 'Pick',
    'editor.tool.mirror': 'Mirror',
    'editor.tool.undo': 'Undo',
    'editor.tool.clear': 'Clear',
    'editor.gridAria': '16 by 16 drawable pixel grid',
    'editor.paletteLabel': 'Retro 12-Color Palette',
    'editor.presetsLabel': 'One-Click Sprite Presets',
    'editor.preset.cat': 'Ginger Cat',
    'editor.preset.coffee': 'Hot Coffee',
    'editor.preset.rocket': 'Pixel Rocket',
    'editor.preset.heart': 'Ruby Heart',
    'editor.syncLabel': 'Live Sprite Sync',
    'editor.sendPet': '★ Send to Rooftop',
    'editor.exportPng': '↓ Export 512px PNG',
    'editor.toast.pick': 'Picked color {hex}',
    'editor.toast.export': 'Exported crisp 512×512 pixel PNG!',
    'editor.toast.mirrorOn': 'Mirror drawing enabled',
    'editor.toast.mirrorOff': 'Mirror drawing off',
    'editor.toast.clear': 'Canvas cleared',
    'editor.toast.preset': 'Loaded preset · {name}',
    'editor.toast.sent': 'Sent to rooftop! Scroll up to meet your new pixel companion.',
    'editor.color.0': 'Cocoa Black',
    'editor.color.1': 'Cream White',
    'editor.color.2': 'Terracotta',
    'editor.color.3': 'Sunbeam Gold',
    'editor.color.4': 'Moss Green',
    'editor.color.5': 'Sky Blue',
    'editor.color.6': 'Sakura Pink',
    'editor.color.7': 'Nebula Violet',
    'editor.color.8': 'Mint Cyan',
    'editor.color.9': 'Arcade Red',
    'editor.color.10': 'Warm Tan',
    'editor.color.11': 'Stone Gray',

    // Section 3 · Hi-Bit Gallery & JRPG Modal
    'gallery.aria': 'Hi-Bit Pixel Art Gallery',
    'gallery.titleHtml': 'Miniature Pixel Gallery <span class="section-title__en">HI-BIT TRIAD</span>',
    'gallery.desc':
      'A cohesive triptych of modern Hi-Bit pixel illustrations — dusk, nature, and starlight. Click any piece to open its retro JRPG typewriter plaque and lore.',
    'gallery.cta': '▶ Open JRPG Plaque',
    'art.study.alt': 'Floating cozy pixel art study bathed in sunset light',
    'art.study.code': 'ART 01 / FLOATING STUDY',
    'art.study.title': 'Sunset Cloud Desk',
    'art.study.desc':
      'CRT glow meets drifting coffee steam inside a miniature studio floating above golden sunset clouds.',
    'art.study.speaker': 'PIXEL CURATOR',
    'art.study.story':
      'Amber sunset light spills over the cumulus outside while a beige CRT hums softly on the desk, coffee rising in three-pixel wisps of steam. This is where every digital toy begins — warm, quiet, with a desk lamp that never goes out.',
    'art.greenhouse.alt': 'Victorian glass pixel conservatory with ferns and a napping cat',
    'art.greenhouse.code': 'ART 02 / CONSERVATORY',
    'art.greenhouse.title': 'Glass Dome Afternoon',
    'art.greenhouse.desc':
      'Morning shafts cut across wrought-iron glass, terracotta ferns, golden motes, and a napping cat.',
    'art.greenhouse.speaker': 'BOTANIST',
    'art.greenhouse.story':
      'Morning rays slant through iron-framed panes, tracing every fern frond and terracotta pot in crisp pixels while a cat curls asleep in the wicker chair. Great interaction design is much like tending a greenhouse: prune the excess so light and breathing room fill every corner.',
    'art.station.alt': 'Starlight pixel train waiting at a wooden platform in the twilight clouds',
    'art.station.code': 'ART 03 / STARLIGHT STATION',
    'art.station.title': 'Twilight Cloud Express',
    'art.station.desc':
      'A vintage wooden platform suspended above lavender twilight clouds, where a glowing teal tram awaits.',
    'art.station.speaker': 'CONDUCTOR',
    'art.station.story':
      'Perched above violet evening clouds, the wooden platform greets a vintage teal tram with warmly lit windows. Where is the next stop? Perhaps your first real product, or a brand-new creative experiment — this train always pauses for you.',
    'jrpg.close': '× Close',
    'jrpg.closeAria': 'Close exhibition plaque',
    'jrpg.imgAlt': 'Pixel art illustration detail',
    'jrpg.like': '♥ Like',
    'jrpg.likeCount': '♥ Like ({count})',
    'jrpg.prev': '← Prev',
    'jrpg.next': 'Next →',

    // Section 4 · Pocket 8-bit Music Box
    'musicbox.aria': 'Pocket 8-bit Chiptune Music Box',
    'musicbox.titleHtml': 'Pocket 8-bit Music Box <span class="section-title__en">SEQUENCER</span>',
    'musicbox.desc':
      'Synthesized live with native Web Audio. Tuned to a cozy C-major pentatonic scale so every lit pad blends into crisp chiptune harmony.',
    'seq.play': '▶ PLAY',
    'seq.stop': '■ STOP',
    'seq.preset.breeze': 'Afternoon Breeze',
    'seq.preset.train': 'Starlight Tram',
    'seq.random': 'Randomize',
    'seq.clear': 'Clear',
    'seq.gridAria': '8-step pentatonic chiptune sequencer',
    'seq.note.0': 'C5 HIGH',
    'seq.note.1': 'A4 BRIGHT',
    'seq.note.2': 'G4 WARM',
    'seq.note.3': 'E4 MID',
    'seq.note.4': 'C4 BASS',
    'seq.padAria': '{note} Step {step}',
    'seq.toast.preset': 'Loaded melody · {name}',
    'seq.toast.random': 'Generated a random pentatonic chiptune!',

    // Section 5 · Pixel Postbox & Guestbook
    'postbox.aria': 'Pixel Postbox and Sticker Guestbook',
    'postbox.titleHtml': 'Pixel Postbox &amp; Wall <span class="section-title__en">GUESTBOOK</span>',
    'postbox.desc':
      'Finished exploring the atelier? Drop a retro sticky note. Your message is saved locally in your browser and stays pinned across visits.',
    'postbox.nameLabel': 'Your Pixel Handle',
    'postbox.namePlaceholder': 'e.g. Pixel Wanderer / Player 01',
    'postbox.msgLabel': 'Your Note',
    'postbox.msgPlaceholder': 'Share an idea, pixel dream, or just say hi...',
    'postbox.status.ready': 'Ready · Post a sticky note to the wall',
    'postbox.status.empty': 'Write a short message before posting!',
    'postbox.status.sent': 'Delivered! Your note is now pinned to the wall.',
    'postbox.submit': '✉ Send Pixel Mail',
    'postbox.anon': 'Pixel Wanderer',
    'postbox.toast.sent': 'Pixel mail sent · from {author}',
    'postbox.note.n1.author': 'Atelier Host',
    'postbox.note.n1.text':
      'Welcome to Pixel Atelier! Jump into the rooftop [?] blocks, or paint a sprite in the Studio to summon it upstairs.',
    'postbox.note.n2.author': 'Ginger Cat 02',
    'postbox.note.n2.text':
      'Every click on the pentatonic music box sounds magical — pair it with the Midnight Arcade cartridge for peak vibes!',
    'postbox.note.n3.author': 'Star Traveler',
    'postbox.note.n3.text':
      'Exported my pixel coffee mug as a crisp 512px PNG avatar — those razor-sharp pixel edges look awesome!',
    'postbox.note.n4.author': 'Pocket Gamer',
    'postbox.note.n4.text':
      'Love that it includes a classic DMG olive-green cartridge — instant nostalgia for late-night handheld sessions.',

    // Footer
    'footer.copy': '© 2026 PIXEL ATELIER · CRAFTED 199X',
    'footer.backTop': '↑ Back to Rooftop',
  },
};

function normalizeLang(value) {
  if (!value || typeof value !== 'string') return null;
  const lower = value.trim().toLowerCase();
  if (lower === 'en' || lower === 'zh') return lower;
  return null;
}

export function detectInitialLang() {
  // 1. URL 参数 ?lang=en / ?lang=zh
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = normalizeLang(params.get('lang'));
    if (fromUrl) {
      try {
        localStorage.setItem(STORAGE_KEY, fromUrl);
      } catch {
        // 忽略存储限制
      }
      return fromUrl;
    }
  } catch {
    // 忽略 URL 解析异常
  }

  // 2. localStorage('archive-lang')
  try {
    const saved = normalizeLang(localStorage.getItem(STORAGE_KEY));
    if (saved) return saved;
  } catch {
    // 忽略存储读取异常
  }

  // 3. 浏览器语言：仅 zh* 为 zh，其余默认 en
  const navLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
  return navLang.startsWith('zh') ? 'zh' : 'en';
}

let currentLang = detectInitialLang();
const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function t(key, params = null) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  let str = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function applyStaticDom() {
  const lang = currentLang;
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  document.documentElement.dataset.lang = lang;

  document.title = t('meta.title');
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) descMeta.setAttribute('content', t('meta.description'));

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (key) el.innerHTML = t(key);
  });

  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const raw = el.dataset.i18nAttr;
    if (!raw) return;
    raw.split(',').forEach((pair) => {
      const idx = pair.indexOf(':');
      if (idx === -1) return;
      const attr = pair.slice(0, idx).trim();
      const key = pair.slice(idx + 1).trim();
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });

  const toggleBtn = document.getElementById('lang-toggle');
  if (toggleBtn) {
    if (lang === 'zh') {
      toggleBtn.textContent = 'EN';
      toggleBtn.setAttribute('aria-label', 'Switch to English');
      toggleBtn.setAttribute('title', 'Switch to English');
    } else {
      toggleBtn.textContent = '中文';
      toggleBtn.setAttribute('aria-label', '切换至中文');
      toggleBtn.setAttribute('title', '切换至中文');
    }
  }
}

export function setLang(nextLang, { persist = true, notify = true } = {}) {
  const normalized = normalizeLang(nextLang) || 'en';
  currentLang = normalized;

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // 忽略存储限制
    }
  }

  applyStaticDom();

  if (notify) {
    listeners.forEach((fn) => {
      try {
        fn(normalized);
      } catch {
        // 隔离单个回调异常
      }
    });
    window.dispatchEvent(new CustomEvent('archive-lang-change', { detail: { lang: normalized } }));
  }

  return normalized;
}

export function toggleLang() {
  return setLang(currentLang === 'zh' ? 'en' : 'zh', { persist: true, notify: true });
}

export function onLangChange(fn) {
  if (typeof fn === 'function') listeners.add(fn);
  return () => listeners.delete(fn);
}

export function initI18n() {
  applyStaticDom();
  return currentLang;
}
