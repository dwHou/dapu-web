# 官网验收记录

日期：2026-12-14。验收对象为独立的 dapu-web 静态站点，默认发布路径 `/dapu-web/`（`/dapu/` 为核心仓库可选跳转入口）。

## 已完成

- **干净安装与独立构建**：把包文件、配置、src、public 和 tests 复制到不含核心仓库的新目录，`npm ci --offline --ignore-scripts`、生产构建和配置测试通过。
- **配置测试**：4 个 Node 测试通过。覆盖默认子路径、自定义根域部署，以及对非 HTTPS、凭据、查询、路径穿越和非法 base 的拒绝。
- **浏览器**：使用 Playwright 1.58.0 与本机 Chrome。1440、1024、768、390、320 五种宽度下，主页、教程、文档、社区及独立案例共 25 组页面检查通过，无页面横向溢出。
- **交互**：鼠标切换四步；Home、End、方向键切换并同步焦点、选中面板和进度；复制成功与不可用提示；无 JavaScript 时第一步和普通导航可用。
- **链接与资源**：21 个内部页面/锚点检查通过。两张指定图片正常加载，原件和发布副本逐字节一致。未出现浏览器控制台错误、CSP 错误或资源加载失败。
- **依赖审计**：固定 `css-what@8.1.0` 后，npm audit 报告 0 个漏洞。
- **静态输出**：约 320 KB，仅 HTML、CSS、JS、SVG、WebP 和 robots.txt，无符号链接、目标仓库、Git 课程对象、权重或凭据。
- **工作流**：两个 YAML 文件可解析；官方 Actions 固定至经远端查询的提交。前端 pages.yml 在 main 推送后自动构建部署，PR 只构建；核心仓库 Pages 工作流只发布固定跳转。
- **OpenSpec**：核心仓库的 add-project-website 严格校验通过。

截图由浏览器验收脚本生成到 `test-results/`，不进入 Git 历史。`home-desktop.png` 为桌面首屏，其余为桌面和手机的各页面长截图。

## 内容边界

通用快速开始不指定某个目标案例。虚构报表工具用于解释教学方法。AvatarForever 独立页面只汇总已有本地实验记录；CUDA 推理、专家审阅和学习效果仍按未运行或未评估显示。本次官网验收不重新评估核心课程正确性或教学效果。

## 安全复核

静态页面入口和预览索引有界，构建变量明确校验，内容由框架转义，浏览器不执行输入。无账号、会话、上传、跟踪、服务器日志或访客数据存储，因此不涉及应用密钥、认证授权、敏感数据加密和留存。资源使用本地路径，图片通过 img 引入，CSP/referrer meta 生效，公网 HTTPS 由 Pages 提供。部署写权限仅交给独立作业，前端仓库不保存跨仓令牌。测试用 HTTP 只绑定回环地址。

## 发布状态

独立远端 `https://github.com/dwHou/dapu-web` 已在已登录的 GitHub 会话中创建。公开 API 首次检查 dapu 时返回 `has_pages: false`。源码推送、Pages 设置与线上部署结果需分别确认，不能由本地构建通过推断上线。

### 最终本地位置与远端限制

独立 Git 仓库已迁到 `/Applications/Programming/code/dapu-web`，不再位于核心仓库。完整源码已保存为本地 Git 提交。GitHub 远端已创建，但本次未能推送：HTTPS 终端没有可用的凭据，现有 SSH 连接的主机身份校验未通过。未修改主机信任或降低校验。

可以在已登录的 GitHub Desktop 中添加该本地仓库并 Push origin，随后按 README 在 dapu-web 仓库把 Pages Source 设为 GitHub Actions，即可在 main 推送时自动发布。当前没有观察到线上部署成功，不将预期 Pages 地址标为已上线。

## Product narrative and localization update — 2026-12-14

English is now the default and Simplified Chinese is complete under /zh/. Shared templates generate five product pages per language, plus the English 404 page. The story focuses on developer problems, architectural decisions, code comprehension and current CLI capabilities. The original artwork is unchanged and secondary; game terminology is confined to the optional brand explanation.

Validation: 10 Node tests passed; complete-locale prebuild validation passed; 11 static pages generated. Browser acceptance passed 50 locale/viewport/page combinations at 1440, 1024, 768, 390 and 320 pixels, with 38 internal targets, correct lang/canonical/hreflang/x-default, page/fragment-preserving switching, localized clipboard feedback, keyboard preview, optional artwork and no-JS navigation. No page overflow, browser console, resource or CSP errors were observed. Desktop and mobile screenshots were inspected.

Locale extension requires a registry entry and a complete JSON file, not copied page templates. A third-locale fixture verifies route generation; it is not a published translation. Translation completeness checks structure and nonempty values, not linguistic quality. English and Chinese content was reviewed; five or six languages have not been claimed as delivered.

Security: locale/page selection is allowlisted, registry paths are validated, translation fields are checked before build and escaped by Astro, and fragment updates stay on the generated same-origin targets. No dependencies, external translation requests, user storage, authentication, secrets, logging or privileged access were added. Existing deployment permissions and CSP remain unchanged. Configuration/routing tests and the browser checks cover the new trust boundary; server/native/IPC safeguards remain outside the static app's scope.

The unchanged lockfile retains the prior audited dependency set. Current features remain distinct from the long-term goal of generating courses broadly across repositories; no fixed onboarding time or measured learning gain is promised. References are linked in the homepage and documented in docs/LOCALIZATION.md.


## Visible artwork and local maintainer guide — 2026-12-14

This update supersedes the optional/collapsed artwork placement above. Both original images are now visible in the main homepage without a disclosure: dapu-concept.svg follows the learning method and precedes the interactive demo; dapu-replay.webp accompanies architectural learning on the dark section. One short localized sentence connects the name to studying Go game records. Product headings and controls stay literal. Both originals, public copies and dist copies have matching SHA-256 hashes, with no recoloring or cropping.

Validation: complete translation check, 11-page production build and all 10 Node tests passed. Browser acceptance passed all 50 locale/viewport/page combinations and 38 internal targets, including visible artwork, successful image loads, preserved aspect ratios, language/fragment switching, keyboard preview, copy feedback and no-JS navigation. No console, resource or CSP errors remained. The link traversal now waits for lazy artwork loads before leaving each homepage, avoiding normal navigation cancellations being misreported as asset failures. Focused desktop/mobile artwork screenshots were inspected.

README.internal.md documents the verified local development/build/preview commands, separate preview port, Chrome/Python browser checks, screenshots, bilingual content, source image paths and GitHub Desktop publishing. Its foreground preview command was launched on port 4322 and both localized homepages returned successfully. Relative documentation links were checked; the internal guide is outside the built website. The temporary verification preview was stopped after use; the existing port-4321 preview was left running.

Review card for publication: fixed repository assets/content are the trust boundary; framework escaping, locale validation and existing CSP remain in effect. No new dependencies, secrets, logging, visitor data or retention were added. Authentication, sessions, authorization, sensitive-data crypto, IPC/native memory and remote-control safeguards are not applicable to these static content/layout changes. Local previews remain loopback-only. Confirm the content, source assets, recorded tests and intended main-branch deployment scope before publishing; this record does not claim a remote deployment.
