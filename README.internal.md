# Dapu Web 本地维护指南

这份文档面向官网维护者。网站代码在独立的 `dapu-web` 仓库中，使用 Astro 生成静态页面；不需要安装或运行核心 `dapu` Python 项目。本文件是仓库文档，不会作为页面打包到 `dist/`。

## 1. 首次安装

需要 Node.js **24 或更新版本**及 npm。GitHub Actions 使用 Node.js 24。只有浏览器验收需要 Python 3 和本机 Google Chrome，平时改页面无需 Python。

在终端执行：

```sh
cd /Applications/Programming/code/dapu-web
node --version
npm --version
npm ci --ignore-scripts
```

`npm ci` 根据已提交的 `package-lock.json` 安装依赖。首次安装需要网络；拉取的改动涉及依赖文件时，再执行一次。不需要每次启动都重装。

## 2. 日常改页面：开发模式

```sh
cd /Applications/Programming/code/dapu-web
ASTRO_TELEMETRY_DISABLED=1 npm run dev -- --port 4321
```

保持终端运行，浏览器打开：

- 英文主页：<http://127.0.0.1:4321/dapu-web/>
- 中文主页：<http://127.0.0.1:4321/dapu-web/zh/>
- 英文文档：<http://127.0.0.1:4321/dapu-web/docs/>
- 中文文档：<http://127.0.0.1:4321/dapu-web/zh/docs/>

保存 `src/` 或 `public/` 中的改动后，开发服务器会自动更新页面。修改 Astro 配置后，重启服务器更稳妥。前台运行时按 **Ctrl+C** 停止。

网址中的 `/dapu-web/` 是 GitHub Pages 的部署子路径；请使用完整路径。不要双击 `dist/index.html` 用 `file://` 预览。

## 3. 发布前：生产构建与预览

先运行配置/语言测试，再生成真正要发布的文件：

```sh
cd /Applications/Programming/code/dapu-web
npm test
ASTRO_TELEMETRY_DISABLED=1 npm run build
```

构建会先校验中英文翻译完整性，再生成 `dist/`。目前输出 10 个双语产品页面、1 个英文 404 页面，以及 `images/dapu-concept.en.svg` 和 `images/dapu-concept.zh.svg` 两份语言配图；新增页面或语言后数量会改变。

另开一个终端启动生产预览。这里使用 **4322**，可以与 4321 的开发服务器同时运行：

```sh
cd /Applications/Programming/code/dapu-web
ASTRO_TELEMETRY_DISABLED=1 npm run preview -- --port 4322 --ignore-lock
```

打开 <http://127.0.0.1:4322/dapu-web/> 或 <http://127.0.0.1:4322/dapu-web/zh/>。`--ignore-lock` 让这次预览独立前台运行，避免复用 Codex 或其他终端已启动的预览；按 **Ctrl+C** 停止。

**生产预览不会重新编译源码。** 修改源码后，要再次运行 `npm run build`，再刷新预览页面。平时频繁调整应使用开发模式。

## 4. 怎么测试

### 快速检查

```sh
cd /Applications/Programming/code/dapu-web
npm test
ASTRO_TELEMETRY_DISABLED=1 npm run build
git diff --check
```

- `npm test`：目前有 15 项 Node 测试，覆盖部署配置、路径限制、语言注册、完整翻译，以及 SVG 文本转义和资源生成。
- `npm run build`：执行构建前的完整语言检查并生成静态站点。
- `git diff --check`：检查本次改动的空白符错误。

只想检查翻译数据，可运行 `node scripts/validate-locales.mjs`。上述测试不验证核心 Dapu 课程或模型推理。

### 浏览器验收与自动截图

首次准备一个独立 Python 虚拟环境，不影响核心项目：

```sh
cd /Applications/Programming/code/dapu-web
python3 -m venv "$HOME/.venvs/dapu-web-check"
"$HOME/.venvs/dapu-web-check/bin/python" -m pip install -r tests/requirements.txt
```

脚本使用本机 **Google Chrome**，无需下载 Playwright 自带的 Chromium。请先安装 Chrome。Python 环境只用于本地验收，不会进入官网。

按上一节先构建并保持 4322 的生产预览运行，然后在另一个终端执行：

```sh
cd /Applications/Programming/code/dapu-web
"$HOME/.venvs/dapu-web-check/bin/python" tests/browser_check.py --url http://127.0.0.1:4322/dapu-web/
```

脚本会实际打开无头 Chrome，检查：

- 英文、中文 × 5 个页面 × 5 种宽度，共 50 组页面检查，无横向溢出。
- 两张指定配图在正文直接可见、正常加载、保持比例；概念图随语言切换，桌面 WebP 与文字并排且宽度不超过 760px。
- 生成 SVG 的 MIME、图内文字边界和英文无意外中文；8 组语言/宽度/图片动效检查、关键帧对齐、单轮完成、离屏/后台事件停止、运行中减少动态效果，以及观察功能缺失/失败时的静态降级。
- 页面标题、语言标签、canonical、hreflang，以及内部链接与锚点。
- 语言切换保留页面和文档锚点，四步演示的鼠标与键盘操作。
- 复制按钮的成功/不可用反馈，以及关闭 JavaScript 后的导航。
- 浏览器控制台、CSP 与资源错误。

截图保存在根目录的 `test-results/`，已被 Git 忽略。可以从这些文件开始查看：

- `en-home-viewport-1440.png`：英文桌面首屏。
- `en-home-1440.png`：英文桌面主页长截图，包含两张大图。
- `zh-home-390.png`：中文手机主页长截图。
- `en-concept-generated.png`、`zh-concept-generated.png`：构建生成的图内翻译。
- `en-concept-motion-1440.png`、`en-replay-motion-1440.png`：动效中间状态。
- `concept-marker-keyframe.png`、`concept-code-keyframe.png`：棋子与代码高亮的两个关键帧。

验收脚本只接受带明确端口的本机 HTTP 地址，以及 `/dapu-web/` 或 `/dapu/` 子路径；它是针对当前 Pages 配置的本地检查，不用于测试线上网址或自定义域名。更换端口时，预览命令和 `--url` 必须一致。只有使用默认 4321 时才可以省略 `--url`。

### 人工浏览一遍

发布前至少看英文和中文各一次：桌面与手机宽度下标题是否自然换行、语言菜单是否可操作、两张图片是否完整显示、四个演示步骤与文档链接是否可用。结构检查不能代替翻译审校。

## 5. 修改哪些文件

| 想修改的内容 | 源文件 |
| --- | --- |
| 英文文案 | `src/i18n/messages/en.json` |
| 中文文案 | `src/i18n/messages/zh.json` |
| 主页结构、两张图的位置 | `src/templates/Home.astro` |
| 其他页面 | `src/templates/Learn.astro`、`Docs.astro`、`Community.astro`、`AvatarCase.astro` |
| 导航、语言菜单 | `src/components/SiteHeader.astro` |
| 页脚、页面元数据 | `src/layouts/SiteLayout.astro` |
| 演示交互 | `src/components/CoursePreview.astro`、`public/scripts/site.js` |
| 全站基础样式 | `src/styles/global.css` |
| 双语文字排版 | `src/styles/international.css` |
| 图文比例、图片响应式、光点路径与关键帧 | `src/styles/artwork.css` |
| 图片与装饰覆盖层 | `src/components/Artwork.astro` |
| 动效单轮播放与静态降级 | `public/scripts/artwork.js` |
| 概念图保留原件 | `public/images/dapu-concept.svg` |
| 概念图共享模板 | `src/assets/dapu-concept.svg` |
| 图内中英文说明 | 两份语言 JSON 中的 `conceptArtwork` |
| 语言 SVG 的校验、转义与生成 | `src/lib/concept-artwork.mjs`、`src/pages/images/dapu-concept.[locale].svg.ts` |
| 重演插画原件 | `public/images/dapu-replay.webp` |
| 部署配置 | `astro.config.mjs`、`src/lib/deployment.mjs` |
| 自动发布 | `.github/workflows/pages.yml` |

**不要直接改 `dist/images/`。** WebP 在 `public/images/` 维护并在构建时复制；概念图的图形与坐标在 `src/assets/dapu-concept.svg` 维护，图中文字在两份语言 JSON 的 `conceptArtwork` 中维护，构建自动生成语言版本。`public/images/dapu-concept.svg` 保留为原始参考，修改它不会更新正在使用的双语派生图。图注与替代文本仍来自语言文件。

想检查英文/中文图内排版，可在生产预览中分别打开 `http://127.0.0.1:4322/dapu-web/images/dapu-concept.en.svg` 和对应的 `.zh.svg`。图内文本为非空单行，最长 160 个 UTF-16 代码单元，不能包含模板占位符。需要换行时应调整共享模板与字段结构，并同步两种语言。

动效在图片首次进入视口时播放约 3.6 秒，随后静止；离屏或切到后台时结束，滚回不重播。检查第二遍请刷新页面，再向下滚动。系统开启“减少动态效果”时会显示完整静态图片。底图是 `<img>`，上面的矢量覆盖层与底图共用比例坐标；调整图片几何时要同时核对覆盖层的锚点，不要通过裁切图片来适配版式。

中英文字典必须保持相同结构，修改或新增字段时同步维护两份。扩展语言按 [docs/LOCALIZATION.md](docs/LOCALIZATION.md) 操作，不需要复制页面模板。图片来源、摆放说明与可选色调编辑 prompt 见 [ASSETS.md](ASSETS.md)。

## 6. 用 GitHub Desktop 发布

1. 在 GitHub Desktop 中选择本地仓库 `/Applications/Programming/code/dapu-web`。
2. 检查 Changes，确认是准备发布的源文件；`dist/`、`node_modules/` 和 `test-results/` 不需要提交。
3. 本地检查通过后，在 `main` 提交改动，再点击 **Push origin**。如果改动已经提交，只需推送。
4. 打开 [Actions](https://github.com/dwHou/dapu-web/actions)，确认这次提交的 **Build and deploy Pages** 工作流成功，尤其是 `deploy` 作业。
5. 访问 [英文官网](https://dwhou.github.io/dapu-web/) 和 [中文官网](https://dwhou.github.io/dapu-web/zh/)。必要时强制刷新浏览器。

Pages Source 需要设为 **GitHub Actions**，初次配置时已经设置。每次 `main` 更新都会自动安装锁定依赖、运行 Node 测试、构建并部署；PR 只测试和构建。**浏览器验收脚本目前不在 Actions 中，需要本地单独运行。** 修改官网只需推送 `dapu-web`，不需要同时发布核心 `dapu`。本地通过或 Push 成功不等于部署成功，以 Actions 结果为准。

## 7. 常见问题

| 现象 | 处理 |
| --- | --- |
| Node 版本不兼容 | 先确认 `node --version` 至少为 24，再安装依赖。 |
| 端口被占用 | 换一个空闲端口，并同步修改打开的网址和浏览器测试的 `--url`。以终端实际打印的地址为准。 |
| 提示已有 Astro 服务 | 可用 `npm run dev -- status` 或 `npm run preview -- status` 检查；确认属于本项目后，用 `npm run dev -- stop` 或 `npm run preview -- stop` 停止对应服务。也可在空闲端口加 `--ignore-lock` 新开前台实例。 |
| 修改文案后预览没有变化 | 确认正在看开发地址还是生产预览。生产预览需要重新构建；确认当前目录是 `dapu-web`。 |
| 图片仍是旧版 | WebP 检查 `public/images/`；双语概念图检查共享模板和 `conceptArtwork`。重新构建、强制刷新；不要只改 `dist/images/` 或保留的原始 SVG。 |
| 动效没有再次播放 | 每次页面加载只播放一次，刷新后再滚动到图片；检查系统是否开启“减少动态效果”。静态图片完整显示是正常降级行为。 |
| 翻译检查失败 | 按错误路径检查两份 JSON 的字段、数组结构、值类型和空字符串；不要用删除校验来跳过缺译。 |
| 浏览器测试连接失败 | 先确认生产预览仍在运行，完整网址和端口与 `--url` 一致。 |
| 找不到 Chrome | 安装本机 Google Chrome；脚本指定 `channel='chrome'`。 |
| 本地正常，官网未变 | 检查是否推送到了 `dapu-web/main`，再查看对应提交的 Actions 构建与部署结果。 |

当前本地服务只监听回环地址。`SITE_URL` 与 `BASE_PATH` 控制发布链接，不是开发服务器地址；日常本地开发不需要修改它们，也不需要令牌或 `.env`。
