# dapu-web · 打谱官网

dapu 的独立前端仓库。官网、教程、文档和案例展示与 [dapu 核心工具](https://github.com/dwHou/dapu) 分开维护。

## 本地开发

需要 Node.js 24 或更新版本、npm 以及该目录。无需 Python 核心仓库、上级目录或本地课程产物。

```sh
npm ci --ignore-scripts
ASTRO_TELEMETRY_DISABLED=1 npm run dev
```

打开终端显示的地址并访问 `/dapu/`。生产构建与预览：

```sh
npm test
ASTRO_TELEMETRY_DISABLED=1 npm run build
ASTRO_TELEMETRY_DISABLED=1 npm run preview -- --port 4321
```

本地生产预览地址为 `http://127.0.0.1:4321/dapu/`。开发与测试的 HTTP 仅限本机；发布站点使用 HTTPS。

## 页面与内容边界

| 路径 | 内容 |
| --- | --- |
| `/dapu/` | 品牌主页、两张指定插图、交互预览与参与入口。 |
| `/dapu/learn/` | 通用教学路线，以虚构报表工具演示。 |
| `/dapu/docs/` | 目标仓库证据、计划审阅、构建与验证的通用命令。 |
| `/dapu/cases/avatarforever/` | 独立的真实案例摘要，标明本地记录和验证边界。 |
| `/dapu/community/` | GitHub Issues 与参与入口。 |

预览中的代码与结果是教学示意，不执行代码或访问目标仓库。AvatarForever 仅为网站案例，不是核心库的默认目标。网站不包含课程 Git 对象、目标源码或权重。原有项目还在早期，VS Code 播放器未作为已发布能力宣传。

插图来源和替换说明见 [ASSETS.md](ASSETS.md)。更新图片时可以替换两个公开文件，保持发布名不变；布局不会读取 dapu 仓库的素材目录。

## 发布到 dapu 的 GitHub Pages

预期地址：`https://dwhou.github.io/dapu/`。此地址需要完成下述设置后才会上线。

1. 将本仓库发布为公开的 `dwHou/dapu-web`，主分支为 `main`。此仓库自己的 CI 负责构建和配置测试，不持有跨仓发布凭据。
2. 将 dapu 仓库中的 `.github/workflows/website.yml` 提交到其 `main`。
3. 在 **dwHou/dapu → Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
4. 在 **dwHou/dapu → Actions → Website · GitHub Pages → Run workflow** 中选择要发布的 `dapu-web` 分支、标签或完整提交 SHA。
5. 等待 build/deploy 作业通过，打开部署输出链接，再把该地址设为 dapu 仓库 About 中的 Website。

部署工作流在 **dapu 仓库** 中运行，显式检出 **dapu-web**，所以 Pages 归属仍为 `/dapu/`。源码不会混入核心仓库，也不需要把个人访问令牌放到前端仓库。前端更新后需要在 dapu 中手动触发发布；这是本版本明确的发布方式。

回滚时重新运行发布工作流，将 `site_ref` 填为前一个已验证的前端提交 SHA。工作流日志会打印实际构建的提交。固定发布 SHA 可以避免分支在检查后发生移动。

### 自定义域名或改用 dapu-web 自己的 Pages

构建配置支持以下公开变量，不需要改页面内的链接：

```sh
SITE_URL=https://example.com BASE_PATH=/ npm run build
```

若改为 `dapu-web` 自己托管，使用 `SITE_URL=https://dwhou.github.io BASE_PATH=/dapu-web/`，并将 Pages 工作流放入该仓库。`SITE_URL` 只接受无凭据、路径、查询和片段的 HTTPS origin；`BASE_PATH` 接受 `/` 或形如 `/dapu/` 的安全路径。

## 验证

配置测试使用 Node.js 标准库。浏览器验收是独立的 Python 工具，仅开发时安装：

```sh
python3 -m venv /tmp/dapu-web-check
/tmp/dapu-web-check/bin/pip install -r tests/requirements.txt
/tmp/dapu-web-check/bin/python -m playwright install chromium
# 另一个终端启动生产预览后运行
/tmp/dapu-web-check/bin/python tests/browser_check.py
```

默认使用本机 Google Chrome，避免重复下载；如只安装 Playwright Chromium，可把脚本启动选项的 `channel="chrome"` 去掉。脚本检查手机到桌面的多种宽度、内部页面和锚点、鼠标与键盘切步、复制失败提示、无 JS 阅读和控制台错误。截图写入被 Git 忽略的 `test-results/`。

## 依赖与安全边界

- 构建依赖：npm 官方 registry 的 `astro@7.5.1`，完整解析版本记录在 `package-lock.json`。
- 修复覆盖：`css-what@8.1.0`，用于解决 Astro SVG 构建链中旧 CSS 解析器的安全公告；保留锁文件并用 `npm audit` 复核。
- 浏览器验收：`playwright==1.58.0`，只用于本机开发，不进入网站产物。
- 页面没有登录、Cookie、访客数据存储、统计服务或上传入口，无需应用密钥、会话、加密存储和数据留存策略。
- 固定内容由 Astro 转义；客户端只切换预渲染面板及写入文本，不使用 `innerHTML`、`eval` 或外部脚本。
- 图片以 `img` 加载；所有字体由本机提供。生产页面带 CSP 和 referrer meta，HTTPS 由 GitHub Pages 提供。
- GitHub Actions 固定官方 Action 提交，构建仅用只读权限，Pages/OIDC 写权限仅给独立部署作业。私有前端仓库需要另行配置授权，当前工作流面向公开仓库。

发布前复核：配置输入、依赖审计、公开文件范围、无凭据与跟踪、静态资源策略、浏览器验收及部署权限。认证、服务端授权、IPC、原生内存与敏感数据加密不在此静态站点范围。
