# 拾光集 · Personal Site

个人主页：拾光集静态页面 + 可以走进去的 3D 世界「My Home」。

- 站点（启用 GitHub Pages 后）：<https://huzhihen.github.io/personal-site/>
- GitHub：<https://github.com/huzhihen>
- 邮箱：<zhihenghu@nuaa.edu.cn>

纯静态 HTML / CSS / JavaScript，无需构建步骤。

## 目录

```text
.
├── index.html          # 首页
├── about/              # 关于
├── gallery/            # 画廊
├── columns/            # 专栏
├── articles/           # 文章正文
├── assets/             # 图片、图标等
├── css/                # 全站样式
├── js/                 # 交互脚本
├── homecraft/          # 3D 世界「我的世界」
├── .nojekyll           # 关闭 GitHub Pages 的 Jekyll 处理
└── README.md
```

## 我的世界（homecraft/）

`homecraft/` 基于 [Homecraft](https://github.com/terryHu7/homecraft)（MIT License），
场景参考其 `examples/terry-home`，并已替换为个人信息。

- 入口页面：`homecraft/index.html`
- 世界布局：`homecraft/world/layout.js`（岛屿、出生点、站点坐标）
- 场景搭建：`homecraft/world/build.js`
- 页面卡片：`homecraft/index.html` 里的 `<article data-station="...">`
- 皮肤、Dock、留言配置：`homecraft/home.config.js`
- 站点名称与 logo：`homecraft/homecraft.json`
- `homecraft/engine/`、`homecraft/vendor/` 是运行时文件，一般不要修改

`homecraft/` 下保留了上游 Homecraft 的完整内容（含 `docs/`、`examples/`、
`tools/` 和 `plugin/`），方便本地查阅和二次开发；`homecraft/examples/terry-home/`
是当前世界的上游样板间，仅作参考，站点实际使用的是根级文件。

## 本地预览

在仓库根目录启动一个静态服务器：

```bash
python3 -m http.server 8899
```

然后打开：

- 整站：<http://127.0.0.1:8899/>
- 3D 世界：<http://127.0.0.1:8899/homecraft/>

调试 3D 世界时更推荐使用自带服务器（带 `Cache-Control: no-cache` 与 Range 支持）：

```bash
python3 homecraft/tools/serve.py --lan
```

不要直接双击 `index.html`；`file://` 下浏览器不会加载 ES Module，3D 世界无法启动。
修改文件后如果页面没变化，请强制刷新（`Ctrl+Shift+R` / `Cmd+Shift+R`）。

## 部署

使用 GitHub Pages 发布：

1. 仓库 Settings → Pages → Source 选择 `Deploy from a branch`
2. 分支选择 `main`，目录选择 `/ (root)`
3. 推送后访问 `https://huzhihen.github.io/personal-site/`

如果仓库是私有的，GitHub Pages 需要账号套餐支持；也可以把仓库改为公开。
3D 世界会随仓库一起发布在 `/homecraft/` 路径下。

## 内容修改

- 首页文案与入口链接：`index.html`
- 全站配色与版式：`css/style.css`（顶部的 `:root` 变量）
- 文章与专栏：`articles/*.html`、`columns/index.html`
- 画廊：`gallery/index.html`
- 关于页：`about/index.html`
- 3D 世界：见上方 `homecraft/` 文件列表

## 许可与致谢

- 3D 世界基于 [Homecraft](https://github.com/terryHu7/homecraft)，MIT License，见 `homecraft/LICENSE`
- 场景参考 Homecraft 的 `examples/terry-home`
- three.js 以 MIT License 随 `homecraft/vendor/` 分发
