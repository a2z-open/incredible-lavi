#!/usr/bin/env node
// Self-test for check-experience.mjs --sweep. Needs the same Playwright setup as the checker.
// Usage: node test-sweep.mjs [--browser /path/to/chrome]
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const here = path.dirname(fileURLToPath(import.meta.url));
const extra = process.argv.slice(2);
const check = (page) => {
  const out = mkdtempSync(path.join(tmpdir(), 'lavi-sweep-'));
  let code = 0;
  try {
    execFileSync(process.execPath, [path.join(here, 'check-experience.mjs'), path.join(here, 'fixtures', page),
      path.join(here, 'fixtures', 'opening.json'), '--sweep', '--out', out, ...extra], { stdio: 'pipe' });
  } catch (error) { code = error.status; }
  return { code, report: JSON.parse(readFileSync(path.join(out, 'report.json'), 'utf8')) };
};

const flawed = check('sweep-flawed.html');
assert.equal(flawed.code, 1, 'the flawed page should fail the sweep');
const rules = new Set(flawed.report.runs.flatMap(run => run.sweep?.findings ?? []).map(f => f.rule));
for (const rule of ['contrast', 'gradient-text', 'side-stripe', 'tiny-text', 'invisible-text', 'tight-tracking', 'long-measure', 'narrow-overflow', 'eyebrow']) {
  assert.ok(rules.has(rule), 'expected a ' + rule + ' finding');
}
const contrast = flawed.report.runs[0].sweep.findings.filter(f => f.rule === 'contrast').map(f => f.where);
assert.deepEqual(contrast, ['p#faint'], 'only the light gray paragraph fails contrast');

const sound = check('sweep-sound.html');
assert.equal(sound.code, 0, 'the sound page should pass: ' + JSON.stringify(sound.report.runs.map(r => r.sweep)));
const overMedia = sound.report.runs[0].sweep.findings.filter(f => f.rule === 'over-media');
assert.ok(overMedia.length > 0 && overMedia.every(f => f.level === 'check'), 'text over the canvas and image is listed for a look by eye');
assert.ok(!sound.report.runs.some(run => run.sweep.findings.some(f => f.rule === 'invisible-text')), 'transparent decorative text is not reported as invisible');
for (const id of ['p#under', 'p#deco']) assert.ok(overMedia.some(f => f.where.startsWith(id)), id + ' is listed even under a see-through button or hidden from assistive tech');
console.log('sweep self-test passed');
