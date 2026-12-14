# Website content and localization

Dapu is presented as a code-comprehension tool: understand a fixed codebase by studying a sequence of small, source-backed construction steps. English is the default; Simplified Chinese is fully translated. Both original artworks are visible in the homepage, alongside localized captions and a brief Go-inspired name explanation. Product headings, controls and instructions stay literal; visitors do not need to read the fixed Chinese text in the artwork to understand the product.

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
2. Create `src/i18n/messages/<code>.json`, using the English file as the structural reference. Translate every text leaf, including preview output descriptions, copy feedback, image descriptions, accessible labels and page metadata. Preserve array order and structure. Technical code samples, identifiers and fixed source records are shared.
3. Run `node scripts/validate-locales.mjs`, `npm test` and `npm run build`. Missing files, missing/extra keys, empty strings, incompatible values or unsafe/duplicate locale metadata fail validation.
4. Review the text with a fluent reader. Structural validation is not a translation-quality assessment. Do not publish English placeholder text under another language code.
5. Run the browser acceptance script and extend its explicit locale list for the new language. Inspect the longest headings, mobile navigation, tables, code blocks and language switcher. Check direction-specific layouts when adding an RTL language.

The route generator, shared templates, header switcher and alternate metadata derive from the registry. Adding a locale does not require copying page templates. English uses the root URL; other languages use their registered prefix. Assets resolve under the deployment base, independently of locale.

## File ownership

- `src/i18n/locales.mjs`: registered locales and fixed product-page routes.
- `src/i18n/messages/en.json`, `zh.json`: complete content and UI dictionaries.
- `src/i18n/validate.mjs`, `scripts/validate-locales.mjs`: recursive shape and registry validation.
- `src/templates/`: shared product-page markup, with content supplied by locale.
- `src/components/`: shared localized navigation, metadata, commands and preview.
- `src/data/`: fixed illustrative code, CLI snippets and technical values.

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

Only registered locale/page identifiers select content. URLs never select arbitrary files or modules. Translation data is trusted repository content, validated before build and escaped by Astro. Client code switches existing panels and writes text; fragment preservation only updates same-origin generated language links. No new runtime dependency, user data, login, secret storage or remote service was introduced. The existing CSP and minimal Pages permissions remain in place.
