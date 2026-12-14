# Website content and localization

Dapu is presented as a code-comprehension tool: understand a fixed codebase by studying a sequence of small, source-backed construction steps. English is the default; Simplified Chinese is fully translated. Both approved artworks are visible: the concept image has complete language-specific text; the unchanged replay illustration has localized surrounding copy and captions. A brief Go-inspired name explanation accompanies the illustrations. Product headings, controls and instructions stay literal.

## Published routes

| Page | English | Simplified Chinese |
| --- | --- | --- |
| Product | `/dapu-web/` | `/dapu-web/zh/` |
| Learning workflow | `/dapu-web/learn/` | `/dapu-web/zh/learn/` |
| Documentation | `/dapu-web/docs/` | `/dapu-web/zh/docs/` |
| Community | `/dapu-web/community/` | `/dapu-web/zh/community/` |
| Independent case | `/dapu-web/cases/avatarforever/` | `/dapu-web/zh/cases/avatarforever/` |

Existing unprefixed links remain valid and now show English. Explicit language links retain page identity. When scripting is available they also preserve shared section anchors. The switcher works without scripting; there are no language cookies, browser-language redirects or external translation calls.

## Add another language

1. Add one entry to `src/i18n/locales.mjs`: `code`, safe `prefix`, native `name`, compact `short` label, `htmlLang`, `ogLocale` and `direction` (`ltr` or `rtl`). The existing default English locale keeps an empty prefix.
2. Create `src/i18n/messages/<code>.json`, using the English file as the structural reference. Translate every text leaf, including `conceptArtwork` labels/comments/status/slogan, preview descriptions, copy feedback, image descriptions, accessible labels and metadata. Preserve array order and structure. Artwork fields are nonempty single lines limited to 160 UTF-16 code units; double-brace template markers, control characters and malformed Unicode are rejected. Keep exactly one `{step}` marker in `editorTitle` and `progress`; the generator substitutes a validated step number before XML escaping. Technical code samples, identifiers and fixed source records are shared.
3. Run `node scripts/validate-locales.mjs`, `npm test` and `npm run build`. Missing files, missing/extra keys, empty strings, incompatible values or unsafe/duplicate locale metadata fail validation.
4. Review the text with a fluent reader. Structural validation is not a translation-quality assessment. Do not publish English placeholder text under another language code.
5. Run the browser acceptance script and extend its explicit locale list for the new language. Inspect the longest headings, mobile navigation, tables, code blocks and language switcher. Check direction-specific layouts when adding an RTL language.

The route generator, shared templates, header switcher and alternate metadata derive from the registry. Adding a locale does not require copying page or SVG geometry templates. English uses the root URL; other languages use their registered prefix. Images share the base-relative images directory; each language selects `images/dapu-concept.<code>.svg` for default step 6, plus `.step-1.svg` through `.step-5.svg` for its hover sequence, without a page-language directory prefix.

## File ownership

- `src/i18n/locales.mjs`: registered locales and fixed product-page routes.
- `src/i18n/messages/en.json`, `zh.json`: complete content and UI dictionaries.
- `src/i18n/validate.mjs`, `scripts/validate-locales.mjs`: recursive shape and registry validation.
- `src/templates/`: shared product-page markup, with content supplied by locale.
- `src/components/`: shared localized navigation, metadata, commands and preview.
- `src/data/`: fixed illustrative code, CLI snippets and technical values.
- `src/assets/dapu-concept.svg`: shared concept geometry and fixed text placeholders; preserve the original in `public/images/`.
- `src/lib/concept-artwork.mjs`, `src/pages/images/dapu-concept.[locale].svg.ts`: bounded text validation, XML escaping and statically generated language images.
- `src/lib/artwork-steps.mjs`, `src/pages/images/dapu-concept.[locale].step-[step].svg.ts`: fixed step geometry, ordered route targets and localized step-specific image output.
- `src/components/Artwork.astro`, `src/styles/artwork.css`, `public/scripts/artwork.js`: shared images, responsive layout, bounded introduction and deliberate hover replay with cancellation.

The production build runs locale validation automatically through `prebuild`. The existing GitHub Actions workflow calls the same build and therefore cannot publish an incomplete registered translation.

## Editorial guidance

Lead with a concrete developer problem: a function explanation does not show how the full system grew from a minimal working path. Explain architectural decisions through order, dependencies, observable behavior and practice. Address inherited/AI-generated code, onboarding, open-source study and growth for developers who increasingly delegate implementation to AI.

Describe the current product accurately: local CLI, a fixed Git target, source-backed planning evidence, external AI-assisted or manual planning, plan review, independent teaching history, Markdown/JSON artifacts and source verification. Built-in analysis currently focuses on Python. Large-scale course supply across arbitrary repositories is an ambition, not a claim that every repository can already be turned into a high-quality course automatically. Do not promise measured learning gains or a fixed onboarding duration.

The following resources illustrate construction-based learning; descriptions are paraphrased and linked on the homepage:

- [Crafting Interpreters](https://craftinginterpreters.com/)
- [Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html)
- [Build Your Own X](https://github.com/codecrafters-io/build-your-own-x)

Redis and Vue are examples of interesting learning targets, not a catalog of available courses. AvatarForever remains an independent case summary with its original evidence boundaries.

## Trust boundary

Only registered locale/page identifiers select content. URLs never select arbitrary files or modules. Translation data is trusted repository content, validated before build, escaped by Astro in pages and XML-escaped into a fixed SVG template for image resources. The SVG images contain no script, external references or foreignObject. Decoration is fixed local SVG markup, external CSS and bounded client state changes. Client code also switches existing panels and writes text; fragment preservation only updates same-origin generated language links. No new runtime dependency, user data, login, secret storage or remote service was introduced. The existing CSP and minimal Pages permissions remain in place.
