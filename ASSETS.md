# 图片来源

官网使用用户选定的两张现有插图。两张原件保留在包内，前端可以独立构建；概念图的中英文派生版本由共享模板生成，WebP 本体不改色、不裁剪。

| 公开文件 | 用户原文件 | 用途 |
| --- | --- | --- |
| `public/images/dapu-concept.svg` | `docs/website-assets/banner2.svg` | 保留的原始概念图，用作派生模板的来源与对照。 |
| `dist/images/dapu-concept.en.svg`、`.zh.svg` | `src/assets/dapu-concept.svg` 及语言字典的 `conceptArtwork` | 构建生成的双语概念图，在产品方法与交互演示之间常显。Redis、编辑器和步骤是概念示意。 |
| `public/images/dapu-replay.webp` | `docs/website-assets/打谱0.webp` | 深绿色架构学习区的并排插画，桌面宽度上限 760px；也用于社交分享元数据。 |

图中展示的编辑器不代表已经发布的 VS Code 播放器。图片以 `<img>` 引入，不把 SVG 文件作为 HTML 注入。双语版本使用相同几何，说明、代码注释、步骤状态和口号随页面语言变化，代码标识符保持一致。所有图内翻译在构建前校验，并以 XML 文本转义写入固定模板。

## 如何维护

- 修改图中文字：编辑 `src/i18n/messages/en.json` 和 `zh.json` 中的 `conceptArtwork`；每个字段是非空单行文本，最长 160 个 UTF-16 代码单元。新增语言必须完整翻译这些字段。
- 修改图形或排版：编辑 `src/assets/dapu-concept.svg`，保留受支持的文本占位符。构建路由是 `src/pages/images/dapu-concept.[locale].svg.ts`，生成与校验逻辑在 `src/lib/concept-artwork.mjs`。
- 更新输出：运行 `npm run build`；不直接改 `dist/images/`，不手动维护两份几何不同的语言 SVG。
- 调整图片位置或覆盖层：编辑 `src/components/Artwork.astro`；样式、光点路径和关键帧在 `src/styles/artwork.css`，单轮播放状态在 `public/scripts/artwork.js`。

动效只是与底图同 viewBox 的装饰层，图片本体始终完整可见。概念图以棋子、连接箭头和代码行形成短序列；WebP 上的少量光点沿既有光路移动。首次进入视口播放约 3.6 秒，之后静止；离屏或进入后台时结束，不自动重播。减少动态效果、无 JavaScript 或增强功能不可用时保留完整静态画面。装饰层不接收点击或焦点，也不重复朗读。

在 Chrome 中运行 `tests/browser_check.py` 可检查生成图片的 MIME、文字边界、两种语言资源选择、关键帧对齐、响应式布局和静态降级，步骤见 [README.internal.md](README.internal.md)。

`public/favicon.svg` 是代码绘制的简单双棋子标记；没有使用图片生成服务。网站不请求外部字体、图片或统计服务。

## 可选的色调编辑提示词

当前 WebP 原图直接展示在主页深绿色的架构学习部分。若需要将其调整得更贴合官网，可使用以下提示词生成替换版本；网站暂时继续使用原图。

> 保持原图的构图、人物、棋盘、编辑器和所有文字内容不变，只调整色彩与光影。采用温暖、克制的纸本编辑设计风格：背景用暖墨绿黑色，金色降为低饱和古铜与赭金；红色光线改为柔和朱红，绿色改为灰鼠尾草绿。降低霓虹光晕和高光强度，保留清晰的视觉引导。增加轻微纸张或版画质感，避免塑料反光。整体沉稳、温润，与米白纸色、墨黑文字、朱红强调色的网站协调。不要新增、删除或改写文字，不要改变画幅与元素位置。
