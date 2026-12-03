# Front-End Website · 多风格前端创意展示合集容器

<p align="left">
  <a href="./README.md">English</a> | <strong>简体中文</strong>
</p>

本仓库是一个**可扩展的纯静态前端网站合集容器**，每个一级子目录对应一座完全独立的前端可交互网站，并配备根目录合集总导航门户（`index.html`）。

- **合集总门户公网入口（六站一体）**：https://frontend-archive-2026.netlify.app
- **英文版直达入口**：https://frontend-archive-2026.netlify.app/?lang=en
- **GitHub 开源仓库**：https://github.com/qazmlp369/Front-end-website

> 总门户与全部 6 座独立站点均已全面支持**中英双语**：首次访问自动按浏览器语言匹配（海外访客默认英文、中文环境默认中文），支持右上角一键 `EN / 中文` 跨站同步切换，也支持 `?lang=en` / `?lang=zh` 直达指定语言。

---

## 已收录网站列表

| 编号 | 网站名称 | 设计风格与核心交互 | 仓库目录 | 独立线上访问 |
| :--- | :--- | :--- | :--- | :--- |
| `01` | **SOLA · 素境** | 现代建筑极简风 · 温石/曜石双高定切换、物理光影场、材质光感实验室、昼夜建筑对比滑块、Bento 策展抽屉 | [`sola-showcase/`](./sola-showcase/) | https://sola-atelier-2026.netlify.app |
| `02` | **PIXEL ATELIER · 像素工坊** | 现代治愈像素风 · 暖阳/午夜/掌机三卡带换肤、可玩微缩天台、16×16 像素画板精灵联动、Hi-Bit 三联画廊 JRPG 展签、Web Audio 8-bit 音乐盒 | [`pixel-atelier/`](./pixel-atelier/) | https://pixel-atelier-2026.netlify.app |
| `03` | **LUMA · 光境空间** | Apple 液态空间风 · 深空黑×陶瓷白交替、实时液态虹彩球、1:1 滚动逐字点亮、visionOS 3D 空间拆解、四幕丝滑光幕剧场与物理弹簧微交互 | [`luma-space/`](./luma-space/) | https://luma-space-2026.netlify.app |
| `04` | **墨韵 · MÒYÙN** | 当代新中式水墨风 · 生宣素昼/松烟夜墨双境、挥毫水墨画布、四季视差长卷、朱砂篆刻落印与 PNG 导出、动态竹骨折扇与五声古琴丝弦 | [`moyun-ink/`](./moyun-ink/) | https://moyun-ink-2026.netlify.app |
| `05` | **KINETA · 动形展馆** | 新瑞士国际主义动态平面风 · 100vh 五幕撞色手风琴推拉转场、弹性张力网格、可自定义动力学排印、欧普莫尔干涉仪、3D 机械翻牌矩阵墙与可导出 PNG 的 Risograph 三色孔版叠印台 | [`kineta-studio/`](./kineta-studio/) | https://kineta-studio-2026.netlify.app |
| `06` | **瑞象 · RÙI** | 2D 唯美国漫电影互动影院 · 故宫红釉双开宫门转场、长按蓄力高桩雄狮击鼓、同机位拖拽揭面三面川剧变脸、红棠双灵鲤、凌空手绘敦煌长绫与长安升空礼花 | [`rui-heritage/`](./rui-heritage/) | https://rui-heritage-2026.netlify.app |

---

## 仓库目录结构

```text
Front-end-website/
├── index.html          # 合集总导航门户页（中英双语、分类筛选、明暗切换）
├── server.mjs          # 统一本地预览服务器（自动处理子目录尾部斜杠）
├── netlify.toml        # 整仓静态发布配置
├── README.md           # 英文主文档（GitHub 默认首页）
├── README.zh-CN.md     # 中文说明文档
├── sola-showcase/      # 网站 01：SOLA · 素境
├── pixel-atelier/      # 网站 02：PIXEL ATELIER · 像素工坊
├── luma-space/         # 网站 03：LUMA · 光境空间
├── moyun-ink/          # 网站 04：墨韵 · MÒYÙN
├── kineta-studio/      # 网站 05：KINETA · 动形展馆
└── rui-heritage/       # 网站 06：瑞象 · RÙI
```

---

## 本地一键预览全部网站

在仓库根目录运行：

```bash
node server.mjs
```

打开 http://127.0.0.1:4175 即可进入合集总门户，点击任意卡片即可畅游对应子网站：
- 总门户：http://127.0.0.1:4175/
- SOLA · 素境：http://127.0.0.1:4175/sola-showcase/
- PIXEL ATELIER · 像素工坊：http://127.0.0.1:4175/pixel-atelier/
- LUMA · 光境空间：http://127.0.0.1:4175/luma-space/
- 墨韵 · MÒYÙN：http://127.0.0.1:4175/moyun-ink/
- KINETA · 动形展馆：http://127.0.0.1:4175/kineta-studio/
- 瑞象 · RÙI：http://127.0.0.1:4175/rui-heritage/

---

## 如何继续添加新网站

1. 在本仓库根目录新建一个纯英文短横线文件夹（例如 `my-next-site/`），内部确保静态资源使用相对路径（`./css/...`、`./js/...`、`./assets/...`）；
2. 打开根目录的 `index.html`，在顶部 `SITES` 数组中追加一条新网站的中英双语配置；
3. 执行 `git add . && git commit && git push origin main` 推送至 GitHub 即可完成收录。
