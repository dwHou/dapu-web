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


## Localized concept images, balanced layout and motion — 2026-12-14

Baseline: 5b8822f898a34b47d52debe2067fea992b219f35. Original SHA-256 values remain unchanged:

- public/images/dapu-concept.svg: 606caed5c70d47e5e2a95a5218eb063011db599623b35d6df4176ecd771b2a45
- public/images/dapu-replay.webp: b82634f48d484c432872cab4f6ca3692c027ab5f85332b5ae832c0a4fff8dec6
- package-lock.json: 89ac547b892a30ac0a708d68fae12684af3127c5d4d827cf61479284c395ee55

This update supersedes the single mixed-language concept image and the full-row replay image described earlier. A fixed shared SVG geometry template and 14 localized text fields produce dapu-concept.en.svg and dapu-concept.zh.svg at build time. Both originals remain in public/images; only the derived concept images change. English/Chinese page selection respects the deployment base. At 1440px, the replay image is approximately 716 × 403px beside the architectural-learning copy, with a 760px maximum. Narrow layouts stack the complete image after the text. Both artworks remain directly visible.

Validation completed:

- All 15 Node tests passed, including XML escaping/injection-shaped text, missing/extra/empty/oversized/invalid Unicode artwork fields, unknown template placeholders, locale/base allowlists and an additional-language fixture using shared geometry. The fixture is not a published translation.
- Default production build generated 11 HTML pages and two localized SVGs. A separate real build with BASE_PATH=/ and SITE_URL=https://example.com generated correct root-relative image URLs and resources in a temporary output directory; it did not replace the current Pages preview. Published originals and lockfile hashes match the baseline. dist is approximately 460KB.
- The existing browser acceptance passed 50 language/viewport/page combinations and 38 internal targets. Both localized images are selected correctly; both artworks load uncropped at every width, with the desktop width limit and phone stacking checked. Metadata, language/fragment switching, keyboard preview, copy feedback and no-JS navigation passed. No console, resource or CSP errors remained.
- Added browser checks fetched the actual SVG resources, confirmed image/svg+xml MIME, checked their fixed element/attribute structure and visible text bounds, and confirmed that English visible image text contains no Chinese. Standalone renders were inspected in isolated test documents, without changing production markup.
- Eight language/viewport/artwork motion profiles passed, using actual CSS animations at 1440px and 390px. Checks cover image/overlay bounds, normalized tracer positions, non-interactive/hidden decoration, finite 3.6-second animations, natural completion, no automatic replay, offscreen termination, controlled document-hidden/visibility events, live reduced-motion changes, and missing/throwing observer fallbacks. Background-event behavior was exercised with a controlled hidden property in the test, not by claiming an OS-level background test.
- Desktop/mobile static screenshots, generated SVGs and marker/connection/code keyframes were inspected. CSS animation times were paused for deterministic keyframe checks; a natural-completion check confirms the normal end event. A 4-second fallback bounds enhancement state if the event is unavailable. Artwork takes no hover or click to become readable.

Review card: the trust boundary remains fixed repository templates, registered locales and bounded build-time dictionaries. Artwork fields are allowlisted and XML-escaped; static SVGs contain no executable content or external references. Decoration uses local controlled markup/styles/state and does not intercept focus or input. Existing CSP and deployment privileges were not relaxed. No dependencies, secrets, tracking, visitor storage or application logs were added; account/session/authz, sensitive-data crypto and retention, IPC/native-memory and remote-control controls do not apply to this static enhancement. Local HTTP remains loopback-only. Confirm the source assets, reviewed translations, recorded tests and intended publishing commit before deployment. No remote deployment is asserted by this local verification.

ASSETS.md, README.internal.md and docs/LOCALIZATION.md now distinguish the preserved originals, shared source template, language dictionaries, generated resources and motion files. The existing GitHub Desktop → main push → Pages Actions deployment remains unchanged. Generated dist, screenshots and test environments stay outside the committed source.


## Hover selection and ordered step replay — 2026-12-14

Baseline: 08925bd3cd6561cd50fac619960b5b6c99e769da. This update extends the prior one-shot policy: the first visible entry still has a bounded 3.6-second guide, and deliberate mouse hover now selects the image with a warm gold border, approximately 3px lift and stronger shadow. The stationary outer hit region avoids hover oscillation at the raised edge.

Hover cycles use six distinct concept routes (1–6) and four replay-art routes (1/2/3/N), each ending at its corresponding code row. Concept steps take 1.5 seconds each, replay steps 2 seconds each, with a 0.7-second pause per complete cycle. Hover during an active guide queues behind that guide. Leave, offscreen, document-hidden events and reduced-motion changes cancel playback and continuation; fresh hover can start again. Touch retains the brief initial guide. Late or failed step-image loading leaves the complete static image and cannot restart an ineligible frame.

The shared template generates all synchronized concept states: marker, row highlight, editor step, progress count and bar width. Default language images remain step 6; each language gains step-1 through step-5 SVG resources. Fixed geometry lives in artwork-steps.mjs. Bounded integers and XML text escaping protect generation; title/progress translations require a single {step} token. Only same-origin, fixed-name step resources derived from the current valid concept URL can be preloaded. Images are decoded and retained before looping; no raw SVG HTML is injected.

Completed verification:

- All 18 Node tests passed, including all 12 language/step outputs, invalid index/format rejection, unique ordered paths/rows, existing XML escaping, locale extension and deployment checks.
- Production build generated 11 HTML pages and 12 localized SVG states. dist is approximately 552KB. Both original assets and package-lock.json retain the prior recorded hashes; no dependencies or deployment-workflow changes were introduced.
- Full browser acceptance passed 50 language/viewport/page profiles and 38 internal targets at 1440/1024/768/390/320 pixels, plus the existing 8 guide/motion profiles. Layout, metadata, keyboard preview, copy feedback, language/anchor switching, reduced-motion static content and no-JS behavior remain valid. The reduced-motion check accepts either static or consumed/done state while requiring zero motion, rather than relying on a single internal label.
- Added real-mouse checks passed in both languages for 6/4-step order, distinct target endpoints, cycle wrap and pause, synchronized image content/MIME/marker/counter, gold border and -3px transform, stable bottom-edge hovering, paused-guide handoff without reset, repeat hover, and leave/offscreen/background/reduced-motion cancellation. Controlled animation clocks advance scheduled continuation without long fixed waits.
- A held real image request was released only after leave to verify late-preload cancellation and later legitimate hover. A deliberately failed resource request verifies static fallback without uncaught errors. The latter expected fixture error is isolated from the zero-unexpected-console/resource/CSP checks. A mobile touch context confirms no sticky hover loop. Background behavior uses controlled document.hidden/visibilitychange events, not an OS-level background test.
- Desktop selection/target screenshots in both languages and the existing responsive screenshots were inspected. No unexpected browser console, resource or CSP errors remained. Relative documentation links and git diff whitespace checks passed. These are functional and visual checks; GPU frame rate, power consumption and a broad device performance benchmark have not been measured.

Publication review card: entry points remain fixed local artwork plus pointer/visibility/media events. Translation fields, route identifiers and numeric steps are allowlisted/bounded; serialization uses XML escaping, and DOM updates only change controlled attributes/image URLs. The existing CSP, same-origin image policy and minimum Pages privileges remain. No secrets, visitor data, analytics, application logging, new dependencies or retention were added. Account/session/authz, sensitive-data encryption, IPC/native memory and remote-control safeguards do not apply. Local HTTP remains loopback-only. Confirm the reviewed content/assets, recorded tests and intended deployment commit before publishing. Maintainer/source guides describe the new behavior. This local verification does not assert a remote deployment.
