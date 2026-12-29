import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeArcSegmentPath,
  computeSegmentFocusRotation,
  getNearestSegmentIndex,
  normalizeAngleDeg,
  shortestAngleDeltaDeg,
} from './wheelMath';

test('normalizeAngleDeg wraps values into [-180, 180)', () => {
  assert.equal(normalizeAngleDeg(0), 0);
  assert.equal(normalizeAngleDeg(360), 0);
  assert.equal(normalizeAngleDeg(270), -90);
  assert.equal(normalizeAngleDeg(-190), 170);
});

test('shortestAngleDeltaDeg rotates cleanly across the ±180 seam', () => {
  assert.equal(shortestAngleDeltaDeg(170, -170), 20);
  assert.equal(shortestAngleDeltaDeg(-170, 170), -20);
  assert.equal(shortestAngleDeltaDeg(30, 0), -30);
});

test('computeSegmentFocusRotation aligns each of 12 segments at top (-90°)', () => {
  assert.equal(computeSegmentFocusRotation(0, 12), 0);
  assert.equal(computeSegmentFocusRotation(3, 12), -90);
  assert.equal(computeSegmentFocusRotation(6, 12), -180);
  assert.equal(computeSegmentFocusRotation(9, 12), 90);
});

test('getNearestSegmentIndex resolves closest segment after rotation', () => {
  for (let i = 0; i < 12; i++) {
    const rot = computeSegmentFocusRotation(i, 12);
    assert.equal(getNearestSegmentIndex(rot, 12), i);
    assert.equal(getNearestSegmentIndex(rot + 7, 12), i);
    assert.equal(getNearestSegmentIndex(rot - 7, 12), i);
  }
});

test('computeArcSegmentPath emits a valid closed annular SVG path', () => {
  const path = computeArcSegmentPath(250, 250, 120, 220, -104, -76);
  assert.ok(path.startsWith('M '));
  assert.ok(path.includes('A 220 220'));
  assert.ok(path.includes('A 120 120'));
  assert.ok(path.endsWith('Z'));
});

test('computeSnappedWheelRotation locks accumulated angle to nearest detent', async () => {
  const { computeSnappedWheelRotation } = await import('./wheelMath');
  assert.equal(Math.round(computeSnappedWheelRotation(368, 12)), 360);
  assert.equal(Math.round(computeSnappedWheelRotation(-24, 12)), -30);
});
