import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { conceptStep, conceptSteps, replaySteps } from '../src/lib/artwork-steps.mjs';
import { conceptStepRoutes, renderConceptArtwork, validateConceptCopy } from '../src/lib/concept-artwork.mjs';

const template = readFileSync(new URL('../src/assets/dapu-concept.svg', import.meta.url), 'utf8');
const copy = code => JSON.parse(readFileSync(new URL(`../src/i18n/messages/${code}.json`, import.meta.url), 'utf8')).conceptArtwork;

test('every generated concept state agrees on board marker, row, label and progress', () => {
  const points = [[170, 260], [330, 260], [170, 420], [330, 420], [250, 340], [250, 260]];
  for (const code of ['en', 'zh']) for (let number = 1; number <= 6; number += 1) {
    const svg = renderConceptArtwork(template, copy(code), number);
    const [x, y] = points[number - 1];
    assert.ok(svg.includes(`<circle cx="${x}" cy="${y}" r="23"`));
    assert.ok(svg.includes(`y="${206 + (number - 1) * 34}" width="720" height="32"`));
    assert.ok(svg.includes(`width="${Math.round(660 * number / 42)}" height="8"`));
    assert.equal(svg.split(code === 'en' ? `Step ${number} / 42` : `第 ${number} / 42 步`).length - 1, 2);
    assert.doesNotMatch(svg, /\{step\}|\{\{/);
  }
  assert.equal(conceptStepRoutes().length, 10);
});

test('step selection is bounded and formatted labels cannot silently become stale', () => {
  for (const value of [0, 7, 1.5, '1', NaN, Infinity, '__proto__']) {
    assert.throws(() => conceptStep(value), /integer/);
    assert.throws(() => renderConceptArtwork(template, copy('en'), value), /integer/);
  }
  for (const label of ['Step 6 / 42', '{step} {step}']) {
    assert.throws(() => validateConceptCopy({ ...copy('en'), progress: label }), /one step marker/);
  }
});

test('ordered scenes use distinct routes and target rows within original image bounds', () => {
  for (const [steps, width, height] of [[conceptSteps, 1280, 640], [replaySteps, 1672, 941]]) {
    assert.equal(new Set(steps.map(step => step.path)).size, steps.length);
    assert.equal(new Set(steps.map(step => step.targetY)).size, steps.length);
    steps.forEach((step, index) => {
      assert.equal(step.number, index + 1);
      assert.ok(step.x > 0 && step.x < width && step.y > 0 && step.y < height);
      assert.ok(step.targetX + step.targetWidth < width && step.targetY + step.targetHeight < height);
    });
  }
});
