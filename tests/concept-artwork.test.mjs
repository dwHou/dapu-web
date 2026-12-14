import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { locales } from '../src/i18n/locales.mjs';
import { conceptImagePath, conceptRoutes, renderConceptArtwork, validateConceptCopy } from '../src/lib/concept-artwork.mjs';

const template = readFileSync(new URL('../src/assets/dapu-concept.svg', import.meta.url), 'utf8');
const copy = code => JSON.parse(readFileSync(new URL(`../src/i18n/messages/${code}.json`, import.meta.url), 'utf8')).conceptArtwork;

test('registered language images share geometry and completely translate visible text', () => {
  const output = locales.map(({ code }) => renderConceptArtwork(template, copy(code)));
  for (const svg of output) {
    assert.doesNotMatch(svg, /\{\{|<script\b|<foreignObject\b|\bon\w+=|(?:href|src)=/i);
    assert.match(svg, /viewBox="0 0 1280 640"/);
  }
  const withoutText = svg => svg.replace(/<!--[\s\S]*?-->/g, '').replace(/(<text\b[^>]*>)[\s\S]*?(<\/text>)/g, '$1$2');
  assert.equal(withoutText(output[0]), withoutText(output[1]));
  assert.doesNotMatch(output[0].replace(/<!--[\s\S]*?-->/g, ''), /[\u4e00-\u9fff]/u);
  assert.match(output[0], /Step 6 \/ 42/);
  assert.match(output[1], /运行主循环/);
});

test('XML metacharacters remain text and cannot create active SVG markup', () => {
  const content = { ...copy('en'), footer: `A & B <script> "quoted" 'text'` };
  const svg = renderConceptArtwork(template, content);
  assert.match(svg, /A &amp; B &lt;script&gt; &quot;quoted&quot; &apos;text&apos;/);
  assert.doesNotMatch(svg, /<script>/);
});

test('missing, extra, empty, oversized and invalid XML text are rejected', () => {
  const valid = copy('en');
  const missing = { ...valid };
  delete missing.footer;
  for (const invalid of [missing, { ...valid, unknown: 'x' }, { ...valid, footer: ' ' },
    { ...valid, footer: 'x'.repeat(161) }, { ...valid, footer: '\u0000' }, { ...valid, footer: '\ud800' }]) {
    assert.throws(() => validateConceptCopy(invalid), /concept artwork/i);
  }
  assert.throws(() => renderConceptArtwork(template + '{{unknown}}', valid), /Unknown/);
  assert.throws(() => renderConceptArtwork(template.replace('{{footer}}', '{{invalid-name}}'), valid), /Unresolved/);
});

test('image paths follow language and base without a page language prefix', () => {
  assert.equal(conceptImagePath('zh'), '/dapu-web/images/dapu-concept.zh.svg');
  assert.equal(conceptImagePath('en', '/'), '/images/dapu-concept.en.svg');
  assert.equal(conceptImagePath('zh', '/dapu/'), '/dapu/images/dapu-concept.zh.svg');
  assert.throws(() => conceptImagePath('../en'), /Unsupported/);
  assert.throws(() => conceptImagePath('en', '/../'), /Invalid base/);
});

test('an additional complete locale gets an image without copied geometry', () => {
  const entries = [...locales, { code: 'fr', prefix: 'fr', name: 'Français', short: 'FR', htmlLang: 'fr', ogLocale: 'fr_FR', direction: 'ltr' }];
  const fixture = { ...copy('en'), brandSubtitle: 'Fixture for route generation' };
  assert.deepEqual(conceptRoutes(entries).at(-1), { locale: 'fr', filename: 'dapu-concept.fr.svg' });
  assert.match(renderConceptArtwork(template, fixture), /Fixture for route generation/);
});
