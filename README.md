# dapu-web · 打谱官网

dapu 的独立前端仓库。官网、教程、文档和案例展示与 [dapu 核心工具](https://github.com/dwHou/dapu) 分开维护。

## 自动发布

`.github/workflows/pages.yml` 在每次推送到 `main` 后自动完成：安装锁定依赖 → 配置测试 → Astro 静态构建 → 上传 Pages 产物 → 部署。PR 只测试和构建，不发布。也支持手动运行工作流。

主站地址为 `https://dwhou.github.io/dapu-web/`。首次使用需要在 **dapu-web → Settings → Pages → Source** 选择 **GitHub Actions**。之后每次推送会自动更新网站，无需手动运行另一个仓库的工作流，也不需要个人访问令牌或跨仓密钥。

核心仓库 dapu 的 Pages 可以发布一个固定跳转入口，将 `https://dwhou.github.io/dapu/` 转到本网站；该入口只需初次配置，后续前端更新不需要再改核心仓库。对应工作流由 dapu 仓库单独维护。

回滚使用正常的 revert 提交并推送到 `main`，同一流水线会部署回滚后的内容。实际部署版本可在 Actions 日志和 Pages environment 中查看。

## 本地开发

需要 Node.js 24 或更新版本、npm 以及该目录。无需核心仓库、Python 包、上级目录或本地课程产物。

```sh
npm ci --ignore-scripts
ASTRO_TELEMETRY_DISABLED=1 npm run dev
```

打开终端显示的地址并访问 `/dapu-web/`。构建与预览：

```sh
npm test
ASTRO_TELEMETRY_DISABLED=1 npm run build
ASTRO_TELEMETRY_DISABLED=1 npm run preview -- --port 4321
```

生产预览默认地址：`http://127.0.0.1:4321/dapu-web/`。开发和测试的 HTTP 仅绑定本机，公网网站使用 HTTPS。

## 页面与内容边界

| 路径 | 内容 |
| --- | --- |
| `/dapu-web/` | 品牌主页、两张指定插图、交互预览与参与入口。 |
| `/dapu-web/learn/` | 通用教学路线，以虚构报表工具演示。 |
| `/dapu-web/docs/` | 导出目标仓库证据、审阅计划、构建与验证的通用命令。 |
| `/dapu-web/cases/avatarforever/` | 独立的真实案例摘要，标明本地记录和验证边界。 |
| `/dapu-web/community/` | GitHub Issues 与参与入口。 |

预览代码和结果是教学示意，不执行代码或访问目标仓库。AvatarForever 仅为网站案例，不是核心工具的指定目标。网站不包含课程 Git 对象、目标源码或权重。VS Code 播放器未作为已发布能力宣传。

插图来源、替换说明和可选的色调编辑提示词见 [ASSETS.md](ASSETS.md)。图片发布名固定，前端不读取核心仓库的素材目录。

## 自定义部署

构建配置支持公开环境变量：

```sh
SITE_URL=https://example.com BASE_PATH=/ npm run build
```

`SITE_URL` 只接受无凭据、路径、查询和片段的 HTTPS origin；`BASE_PATH` 接受 `/` 或形如 `/dapu-web/` 的安全路径。所有内部 URL、资源与元数据统一适配。

## 验证

配置测试使用 Node.js 标准库。浏览器验收单独安装在开发环境：

```sh
python3 -m venv /tmp/dapu-web-check
/tmp/dapu-web-check/bin/pip install -r tests/requirements.txt
# 另一个终端启动生产预览后运行；本机需要 Google Chrome
/tmp/dapu-web-check/bin/python tests/browser_check.py
```

脚本检查五种宽度、五个页面、内部锚点、鼠标/键盘切步、复制成功/失败、无 JS 导航和控制台错误。截图写入被忽略的 `test-results/`。验收结果和安全复核见 [VERIFICATION.md](VERIFICATION.md)。

## 依赖与安全边界

- npm 官方 registry 的 `astro@7.5.1` 及完整锁文件。
- 固定 `css-what@8.1.0`，修复 SVG 构建链中的 CSS 解析器公告；用 `npm audit` 复核。
- `playwright==1.58.0` 仅用于开发验收，不进入网站。
- 无登录、Cookie、访客数据存储、统计或上传入口，无应用密钥和会话；无需敏感数据加密或留存服务。
- 内容由 Astro 转义，客户端只切换预渲染面板和写入文本，无 `innerHTML`、`eval` 或外部脚本。
- 图片通过 img 加载，字体使用本机资源。生产页面带 CSP/referrer meta，公网 HTTPS 由 Pages 提供。
- 官方 Action 固定提交，构建使用只读权限，Pages/OIDC 写权限仅交给独立部署作业；没有跨仓令牌。

发布前复核输入、依赖、公开文件范围、资源策略、浏览器验收和部署权限。服务端认证授权、IPC、原生内存及敏感数据处理不在该静态站点范围。
