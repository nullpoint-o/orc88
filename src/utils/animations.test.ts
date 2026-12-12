import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCounterValue,
  getSlideChoreography,
  parseCounterTarget,
} from './animations';

test('parseCounterTarget preserves prefixes, Spanish thousands separators, and units', () => {
  const p1 = parseCounterTarget('+260');
  assert.ok(p1);
  assert.equal(formatCounterValue(p1, 0), '+0');
  assert.equal(formatCounterValue(p1, 1), '+260');

  const p2 = parseCounterTarget('≈ 7.000 MW');
  assert.ok(p2);
  assert.equal(formatCounterValue(p2, 0), '≈ 0 MW');
  assert.equal(formatCounterValue(p2, 1), '≈ 7.000 MW');

  const p3 = parseCounterTarget('< 45 min');
  assert.ok(p3);
  assert.equal(formatCounterValue(p3, 0), '< 0 min');
  assert.equal(formatCounterValue(p3, 1), '< 45 min');

  const p4 = parseCounterTarget('15–20 años');
  assert.ok(p4);
  assert.equal(formatCounterValue(p4, 0), '0–0 años');
  assert.equal(formatCounterValue(p4, 1), '15–20 años');

  const p5 = parseCounterTarget('55%');
  assert.ok(p5);
  assert.equal(formatCounterValue(p5, 0), '0%');
  assert.equal(formatCounterValue(p5, 1), '55%');

  assert.equal(parseCounterTarget('Digital'), null);
});

test('getSlideChoreography assigns varied choreographies across all 12 slides', () => {
  const seen = new Set<string>();
  for (let id = 1; id <= 12; id += 1) {
    seen.add(getSlideChoreography(id));
  }
  assert.equal(seen.size, 5);
});
