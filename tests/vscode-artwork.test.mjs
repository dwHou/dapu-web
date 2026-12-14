import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { locales } from '../src/i18n/locales.mjs';
import { renderVscodeScene, scenes, validateVscodeCopy, vscodeRoutes } from '../src/lib/vscode-artwork.mjs';

const copy = code => JSON.parse(readFileSync(new URL(`../src/i18n/messages/${code}.json`, import.meta.url), 'utf8')).vscodeArtwork;
const withoutText = svg => svg.replace(/<title\b[^>]*>[\s\S]*?<\/title>/g, '').replace(/(<text\b[^>]*>)[\s\S]*?(<\/text>)/g, '$1$2');

test('every scene renders in every language with the same geometry and no active markup', () => {
  for (const scene of scenes) {
    const output = locales.map(({ code }) => renderVscodeScene(scene, copy(code)));
    for (const svg of output) {
      assert.match(svg, /viewBox="0 0 960 560"/);
      assert.match(svg, /role="img"/);
      assert.doesNotMatch(svg, /\{\{|<script\b|<foreignObject\b|\bon\w+=|(?:href|src)=/i);
    }
    assert.equal(withoutText(output[0]), withoutText(output[1]), scene);
    assert.doesNotMatch(output[0], /[一-鿿]/u, `${scene} English has no Chinese text`);
  }
});

test('routes cover each scene and language', () => {
  const routes = vscodeRoutes();
  assert.equal(routes.length, scenes.length * locales.length);
  assert.ok(routes.some(route => route.filename === 'vscode-learn.zh.svg'));
});

test('copy is escaped and incomplete copy is rejected', () => {
  const unsafe = structuredClone(copy('en'));
  unsafe.install.toast = `A & B <script>alert(1)</script>`;
  const svg = renderVscodeScene('install', unsafe);
  assert.match(svg, /A &amp; B &lt;script&gt;/);
  assert.doesNotMatch(svg, /<script>/);
  const missing = structuredClone(copy('en'));
  delete missing.learn.next;
  assert.throws(() => validateVscodeCopy(missing), /incomplete: learn/);
  const control = structuredClone(copy('en'));
  control.review.build = 'Build\u0007';
  assert.throws(() => validateVscodeCopy(control), /review.build/);
  assert.throws(() => renderVscodeScene('unknown', copy('en')), /Unknown/);
});
