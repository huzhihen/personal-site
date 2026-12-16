# 拾光集 · Personal Site

个人主页：拾光集静态站点 + 可以走进去的 3D 世界「My Home」。

- 站点（启用 GitHub Pages 后）：<https://huzhihen.github.io/personal-site/>
- GitHub：<https://github.com/huzhihen>
- 邮箱：<zhihenghu@nuaa.edu.cn>

站点用 [Astro](https://astro.build/) 在构建时生成纯静态 HTML，访客端不需要服务器；
文章、作品和图片都是普通文件，可以通过 Git 或网页后台（Pages CMS）上传。

## 目录

```text
.
├── src/
│   ├── pages/              # 路由：首页、画廊、专栏、关于、文章详情、RSS
│   ├── components/         # 页头、页脚、文章卡片、作品卡片、桌宠挂件
│   ├── layouts/            # 页面骨架
│   ├── lib/                # 站点常量与 Markdown 读取
│   ├── pet/                # 悬浮桌宠「一二和布布」的动画源码与样式
│   └── content/
│       ├── articles/       # 文章（Markdown）
│       └── works/          # 作品（Markdown frontmatter）
├── public/
│   ├── assets/             # 现有图片、图标
│   ├── uploads/            # 后台上传的图片
│   ├── css/                # 全站样式
│   ├── js/                 # 交互脚本
│   └── homecraft/          # 3D 世界「我的世界」
├── .pages.yml              # Pages CMS 后台配置
├── astro.config.mjs        # 站点地址与部署路径
└── package.json
```

`astro.config.mjs` 里的 `base: '/personal-site'` 对应 GitHub Pages 的项目路径。
如果以后换成自定义域名或 `huzhihen.github.io` 仓库，需要同步修改。

## 本地预览

需要 Node.js 22.12 或更高版本。

```bash
npm install
npm run dev
```

打开 <http://localhost:4321/personal-site/>。开发服务器里 3D 世界的地址是
<http://localhost:4321/personal-site/homecraft/index.html>；构建后（以及
GitHub Pages 上）是 `/homecraft/`。

构建与预览产物：

```bash
npm run build      # 输出到 dist/
npm run preview
```

调试 3D 世界时也可以单独使用它自带的服务器（带 `Cache-Control: no-cache`）：

```bash
python3 public/homecraft/tools/serve.py --lan
```

## 添加文章

推荐在网页后台操作：

1. 打开 <https://app.pagescms.org>，用 GitHub 登录并授权 `personal-site` 仓库。
2. 在「文章」里新建，填写标题、摘要、分类、日期，上传封面，写正文后保存。
3. 后台会把 Markdown 提交到 `src/content/articles/`，把图片放到 `public/uploads/`。

也可以直接手写文件：在 `src/content/articles/` 新建一个 `.md`：

```markdown
---
title: 文章标题
description: 一句话摘要
category: 设计
date: "2026-12-07"
cover: /uploads/cover.webp
coverAlt: 封面图描述
minutes: 5
draft: false
---

正文用 Markdown 写，支持 `##` 标题、列表、引用和代码。
```

保存后首页「最新文章」、专栏列表、文章详情页、上一篇/下一篇和 RSS 都会自动更新。

- 草稿：`draft: true` 不会出现在站点上
- 封面：可以用 `/assets/...` 现有图片，或后台上传后得到的 `/uploads/...`
- 正文内插图：后台插入的图片会写成 `/uploads/...`，构建时会自动补上 `/personal-site` 前缀

## 添加作品

在 `src/content/works/` 新建 `.md`（可以没有正文）：

```markdown
---
title: 作品名
category: 数字艺术
year: "2026"
order: 6
image: /uploads/work.webp
alt: 作品描述
---
```

`image` 既可以填图片（jpg / png / webp / svg / gif），也可以填视频（mp4 / webm /
mov / m4v / ogv），会根据扩展名自动切换渲染：视频会静音、自动循环、内嵌播放。
视频可选用 `poster` 指定封面图：

```markdown
image: /uploads/demo.mp4
poster: /uploads/demo-cover.webp
```

`order` 同时控制首页横向轨道和画廊页的排序。保存后两个页面都会自动出现，
首页的「/ 05」计数也会跟着变。网页后台的作品「封面（图片或视频）」字段也支持
直接上传图片或视频。

作品封面在首页和画廊页都支持点击（或键盘 Enter / 空格）放大查看：图片打开大图，
视频打开带控制条的放大播放并恢复声音；支持点遮罩、关闭按钮或 Esc 退出。

## 我的世界（public/homecraft/）

`public/homecraft/` 基于 [Homecraft](https://github.com/terryHu7/homecraft)
（MIT License），场景参考其 `examples/terry-home`，并已替换为个人信息。

- 入口页面：`public/homecraft/index.html`
- 世界布局：`public/homecraft/world/layout.js`（岛屿、出生点、站点坐标）
- 场景搭建：`public/homecraft/world/build.js`
- 页面卡片：`public/homecraft/index.html` 里的 `<article data-station="...">`
- 个人主页卡片：`data-station="blog"` 已嵌入站点首页 `../index.html`，卡片右上角 ↗
  可在新标签页打开
- 皮肤、Dock、留言配置：`public/homecraft/home.config.js`
- 站点名称与 logo：`public/homecraft/homecraft.json`
- `engine/`、`vendor/` 是运行时文件，一般不要修改

目录里保留了上游 Homecraft 的完整内容（含 `docs/`、`examples/`、`tools/` 和
`plugin/`），方便本地查阅和二次开发；`examples/terry-home/` 是当前世界的上游
样板间，仅作参考，站点实际使用的是目录根部的入口文件。

## 悬浮桌宠（一二和布布）

每个页面都有一只常驻的「一二和布布」桌宠，来自
[YIERBUBU](https://github.com/RedIce007/YIERBUBU) 的 Canvas 2D 前端（MIT License，
见 `src/pet/LICENSE`），已适配为网页挂件：

- 挂载位置：`src/components/PetWidget.astro`，在 `src/layouts/Base.astro` 中引入，
  因此所有页面都会出现
- 动画与交互源码：`src/pet/`（从 YIERBUBU `src/` 复制并按依赖裁剪，入口为 `main.ts`）；
  网页挂件的拖动、贴边收发与右键菜单逻辑在 `src/pet/widget.ts`
- 挂件样式：`src/pet/pet.css`（全部限定在 `.pet-widget` 下，避免影响全站样式）
- 页面里只显示宠物本体（无边框、无说明文字）：拖动身体或键盘可移动位置；拖到屏幕
  边缘松手会收成贴边圆钮（图标随当前角色显示一二或布布的头部），按住圆钮往里拖
  （或直接点按）即可拖回来；收起时暂停动效与键鼠响应
- 交互：敲键盘、移动鼠标、点按画布键帽时桌宠会同步反应，光标移动时视线会跟随；
  单击宠物身体会触发俏皮吐槽气泡和弹跳反应，双击有额外彩蛋台词；按住头顶可揉头，
  按住左脸颊可捏脸；拖动时宠物会轻微倾斜晃动，放下有落地回弹，这些互动都会冒出
  对应台词气泡，气泡靠近宠物但不遮挡（顶部空间不足时自动翻到下方），一二使用粉白
  配色、布布使用暖棕配色
- 右键点击宠物（或贴边小熊）打开菜单：切换「一二 / 布布」、开关「按键投影」、
  选择 87/98/104/108 键布局、点播互动动作（揉脸、伸懒腰、吹口哨、补妆 / 抠鼻屎、
  喝茶、奶茶、泡面、鸡腿、摸鱼、玩手机、打盹、想念布布 / 想一二），以及
  「收起到边缘 / 展开桌宠」；手动点播的摸鱼、玩手机、打盹会在约 9 秒后自动结束
- 放松里的「想念布布 / 想一二」会随当前角色切换文字（当前是一二时显示「想念布布」，
  当前是布布时显示「想一二」）；点击后头顶飘出一朵小云，云里是对方的小头像，
  云朵配色跟随当前想念对方的角色，约 4 秒后自动消失
- 换班对白：切换角色时，下班的一方先说「下班啦」，接班的一方在击掌时回「辛苦了」，
  两条气泡分别使用各自角色的配色，并跟随正在说话的角色在水平和竖直方向移动
- 首次出场播报：每个角色在页面里第一次出现时会播报一次——当天是传统节日、公历节日
  （元旦 1/1、妇女节 3/8、劳动节 5/1、教师节 9/10、国庆节 10/1）、纪念日（七七事变
  7/7、日本投降日 8/15、九一八事变 9/18、国家公祭日 12/13）或 24 节气时报对应祝福，
  纪念日使用「铭记历史 / 勿忘国耻」等庄重措辞（如「冬至快乐」「春节快乐」
  「国庆节快乐」，清明用「清明安康」）；平常则从天气式问候或鼓励语中随机播报一条
  （不依赖实时天气接口）；农历节日和 24 节气日期分别覆盖 1900–2100 年与 2000–2050 年
- 角色、投影、布局、当前位置和贴边状态保存在浏览器 `localStorage` 的 `shiguang-pet`
  键中，跨页面/刷新后保持
- 与桌面版的差异：网页里不会拦截浏览器默认按键行为，避免影响页面滚动和输入

## 部署

构建产物是 `dist/`，其中已经包含 `homecraft/`、CSS、JS 和图片。
仓库带有 `.github/workflows/deploy.yml`，推送到 `main` 后由 GitHub Actions
构建并发布到 Pages。

1. 仓库 Settings → Pages → Source 选择 `GitHub Actions`
2. 推到 `main`，等待 Actions 完成
3. 访问 <https://huzhihen.github.io/personal-site/>

注意：GitHub Pages 免费账号不支持私有仓库发布。当前仓库如果是私有的，
需要先改为公开（或在账号套餐支持私有 Pages 后调整 workflow 的
`if: ${{ !github.event.repository.private }}` 条件）。

旧版的 `.nojekyll` 已删除；使用 Actions 上传静态产物时不需要它。

## 修改样式与文案

- 全站配色与版式：`public/css/style.css`（顶部 `:root` 变量）
- 文章排版：`public/css/article.css`
- 首页文案、统计数字：`src/pages/index.astro`
- 关于页：`src/pages/about/index.astro`
- 页头、页脚：`src/components/Header.astro`、`Footer.astro`
- 桌宠挂件：`src/components/PetWidget.astro`、`src/pet/pet.css`
- 桌宠台词与出场问候：`src/pet/bubbles.ts`、`src/pet/greetings.ts`
- 个人信息（邮箱、GitHub）：`src/lib/site.js`

## 许可与致谢

- 悬浮桌宠基于 [YIERBUBU](https://github.com/RedIce007/YIERBUBU)，MIT License，
  见 `src/pet/LICENSE`
- 3D 世界基于 [Homecraft](https://github.com/terryHu7/homecraft)，MIT License，
  见 `public/homecraft/LICENSE`
- 场景参考 Homecraft 的 `examples/terry-home`
- three.js 以 MIT License 随 `public/homecraft/vendor/` 分发
