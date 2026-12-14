import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { locales, localizedPath, localizedRoutes, validateRegistry } from '../src/i18n/locales.mjs';
import { validateMessages } from '../src/i18n/validate.mjs';

const read = code => JSON.parse(readFileSync(new URL(`../src/i18n/messages/${code}.json`, import.meta.url), 'utf8'));
const english = read('en');

test('every registered locale has complete, matching, nonempty content', () => {
  for (const locale of locales) validateMessages(english, read(locale.code));
});

test('incomplete or incompatible translations fail instead of mixing languages', () => {
  const missing = structuredClone(english);
  delete missing.preview.steps[0].title;
  assert.throws(() => validateMessages(english, missing), /keys differ/);
  const wrongType = structuredClone(english);
  wrongType.common.copy = [];
  assert.throws(() => validateMessages(english, wrongType), /Missing translated text/);
  const empty = structuredClone(english);
  empty.docs.metaTitle = ' ';
  assert.throws(() => validateMessages(english, empty), /Missing translated text/);
});

test('locale paths keep equivalent page identity beneath either deployment base', () => {
  assert.equal(localizedPath('en', 'docs'), '/dapu-web/docs/');
  assert.equal(localizedPath('zh', 'docs'), '/dapu-web/zh/docs/');
  assert.equal(localizedPath('zh', 'avatar', '/'), '/zh/cases/avatarforever/');
  assert.equal(localizedPath('en', 'home', '/dapu/'), '/dapu/');
  assert.equal(localizedRoutes().length, locales.length * 5);
});

test('unknown languages, pages and unsafe base paths are rejected', () => {
  assert.throws(() => localizedPath('../zh', 'home'), /Unsupported locale/);
  assert.throws(() => localizedPath('en', '__proto__'), /Unknown page/);
  assert.throws(() => localizedPath('en', 'home', '/../'), /Invalid base/);
});

test('duplicate and unsafe registry entries cannot become published routes', () => {
  assert.throws(() => validateRegistry([...locales, locales[0]]), /duplicate/);
  assert.throws(() => validateRegistry([...locales, { ...locales[1], code: 'fr', prefix: '../fr' }]), /Invalid/);
  assert.throws(() => validateRegistry(locales.filter(locale => locale.code !== 'en')), /default locale/);
});

test('a complete third language reuses the page registry without new templates', () => {
  const expanded = [...locales, { code: 'fr', prefix: 'fr', name: 'Français', short: 'FR', htmlLang: 'fr', ogLocale: 'fr_FR', direction: 'ltr' }];
  const french = structuredClone(english);
  validateMessages(english, french);
  const routes = localizedRoutes(expanded).filter(route => route.locale === 'fr');
  assert.equal(routes.length, 5);
  assert.ok(routes.some(route => route.path === 'fr/cases/avatarforever'));
});
