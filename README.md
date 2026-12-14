# Dapu Web

The independent product website, learning workflow, documentation and case studies for [Dapu](https://github.com/dwHou/dapu).

Dapu helps developers understand a codebase by following its reconstruction from a small, verifiable starting point. The site explains architectural learning, inherited and AI-generated code, current CLI capabilities, and the goal of bringing construction-based learning to more repositories.

## Languages

English is the default at `https://dwhou.github.io/dapu-web/`. Simplified Chinese is available at `https://dwhou.github.io/dapu-web/zh/`. Product, learning, documentation, community and the independent AvatarForever case are complete in both languages, including navigation, preview text, copy feedback, accessible labels and metadata.

Use the language menu to keep the current page. Shared section anchors are preserved when scripting is enabled; ordinary language navigation also works without JavaScript. No cookies or external translation service are involved.

To publish another language, add its registry entry and complete message file. Shared templates, routes and alternate metadata are reused. See [content and localization](docs/LOCALIZATION.md) for the extension process, editorial guidance and validation rules.

## Local development

For a step-by-step Chinese maintenance guide covering development, production previews, browser checks, images and GitHub Desktop publishing, see [README.internal.md](README.internal.md).

Use Node.js 24 or newer and npm. The frontend builds independently of the core repository, Python package and local course output.

```sh
npm ci --ignore-scripts
ASTRO_TELEMETRY_DISABLED=1 npm run dev
```

Production build and preview:

```sh
npm test
ASTRO_TELEMETRY_DISABLED=1 npm run build
ASTRO_TELEMETRY_DISABLED=1 npm run preview -- --port 4321
```

Open `http://127.0.0.1:4321/dapu-web/` or its `zh/` counterpart. HTTP is only used for loopback development; the public site uses HTTPS. The build runs complete-locale validation automatically before Astro generates the pages.

## Automatic publishing

`.github/workflows/pages.yml` installs locked dependencies, tests configuration/locales, builds and deploys on every push to `main`. Pull requests only validate and build. The workflow can also be triggered manually.

The repository's Pages Source must be **GitHub Actions**. It was enabled during the initial website setup. Deployment results and the published commit are visible in Actions and the `github-pages` environment. A local build does not establish that a new commit is live.

The core repository may keep `/dapu/` as a fixed redirect to `/dapu-web/`; it does not contain frontend application code and is not needed for normal site updates. No cross-repository personal token or deploy key is required. Roll back with a normal revert commit and push.

## Deployment configuration

All localized links, static assets, canonical URLs and alternate links respect the deployment base:

```sh
SITE_URL=https://example.com BASE_PATH=/ npm run build
```

`SITE_URL` accepts an HTTPS origin without credentials, path, query or fragment. `BASE_PATH` accepts `/` or a safe slash-delimited path such as `/dapu-web/`.

## Browser acceptance

Node tests use the standard library. Browser acceptance is a separate development tool and does not enter the site bundle:

```sh
python3 -m venv /tmp/dapu-web-check
/tmp/dapu-web-check/bin/pip install -r tests/requirements.txt
# Start the production preview in another terminal; local Google Chrome is required.
/tmp/dapu-web-check/bin/python tests/browser_check.py
```

The script checks both languages on five viewport widths, metadata and internal targets, language/page/fragment switching, keyboard preview, clipboard success/failure and no-JavaScript navigation. Screenshots go to ignored `test-results/`. Results and the security review are recorded in [VERIFICATION.md](VERIFICATION.md).

## Content and assets

The homepage links to Crafting Interpreters, Zero to Hero and Build Your Own X as examples of construction-based learning. Claims about present features are kept separate from ambitions and unassessed educational outcomes.

The fictional record-summary tool illustrates the method. AvatarForever remains a separate case summary, not the core tool's required target. No full course, target source or model weights are distributed by this site.

Both approved originals are preserved. A shared SVG template and the language dictionaries generate English and Chinese concept images, selected by page language. The concept diagram follows the learning method; the unchanged replay illustration sits beside the architectural-learning rationale, with a desktop width limit of 760px. A short note explains the Go-inspired name; product copy stays literal.

Decorative overlays play a brief guide on first visible entry. On mouse hover, a warm gold frame and slight lift select the image, while distinct paths cycle through six concept steps or the replay illustration's four targets. The concept image keeps its marker, code highlight and step counter synchronized using predecoded local SVG states. Leaving the image, scrolling it offscreen, backgrounding the page or enabling reduced motion stops playback. Touch keeps the initial guide; no JavaScript and unavailable enhancement support keep complete static artwork. No animation dependency or external resource is required. Source files, generated assets and the optional color-edit prompt are documented in [ASSETS.md](ASSETS.md).

## Dependencies and security

- Build tool: `astro@7.5.1` from the official npm registry, with a committed lockfile.
- Security override: `css-what@8.1.0` fixes the existing SVG toolchain advisory. No dependencies were added for localization.
- Browser acceptance: `playwright==1.58.0`, development use only.
- Translation content is checked at build time and escaped by Astro. Only registered locales and fixed page identifiers can select content.
- Client code switches existing panels, writes text and preserves a fragment on same-origin generated links. It does not evaluate input or inject HTML.
- No login, cookies, tracking, code upload, visitor-data store or application credentials. Fonts and images are local. CSP/referrer policies and least-privilege Pages permissions remain in place.

Before publishing, review the public files, locale quality, dependency lock, resource policy, browser evidence and deployment scope. Server authentication, sensitive-data encryption/retention, IPC and native memory are outside this static site's scope.
