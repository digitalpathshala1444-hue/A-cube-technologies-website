import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WHEEL_AUTO_DEG_PER_SEC,
  WHEEL_AUTO_PERIOD_SEC,
  clampAngularVelocity,
  computeUprightImageBoxSize,
  counterRotationDeg,
  decayAngularVelocity,
  isDragGesture,
  normalizeAngleDeg,
  pointerAngleDeg,
  shortestAngleDeltaDeg,
} from './wheelDragMath';

test('auto rotation matches exact 90s counterclockwise period', () => {
  assert.equal(WHEEL_AUTO_PERIOD_SEC, 90);
  assert.equal(WHEEL_AUTO_DEG_PER_SEC, -4);
  assert.equal(WHEEL_AUTO_DEG_PER_SEC * 90, -360);
});

test('shortestAngleDeltaDeg wraps cleanly across ±180 boundary', () => {
  assert.equal(shortestAngleDeltaDeg(175, -175), 10);
  assert.equal(shortestAngleDeltaDeg(-175, 175), -10);
  assert.equal(shortestAngleDeltaDeg(30, 60), 30);
  assert.equal(shortestAngleDeltaDeg(60, 30), -30);
});

test('normalizeAngleDeg keeps angles inside (-180, 180]', () => {
  assert.equal(normalizeAngleDeg(360), 0);
  assert.equal(normalizeAngleDeg(190), -170);
  assert.equal(normalizeAngleDeg(-180), 180);
});

test('pointerAngleDeg computes expected cardinal angles', () => {
  assert.equal(pointerAngleDeg(100, 0, 100, 100), -90); // 12 o'clock
  assert.equal(pointerAngleDeg(200, 100, 100, 100), 0); // 3 o'clock
  assert.equal(pointerAngleDeg(100, 200, 100, 100), 90); // 6 o'clock
});

test('clampAngularVelocity and decayAngularVelocity stay stable', () => {
  assert.equal(clampAngularVelocity(500), 220);
  assert.equal(clampAngularVelocity(-500), -220);
  assert.equal(clampAngularVelocity(Number.NaN), 0);
  const after = decayAngularVelocity(100, 0.25);
  assert.ok(after > 0 && after < 100);
  assert.equal(decayAngularVelocity(0.2, 0.1), 0);
});

test('isDragGesture discriminates taps from drags', () => {
  assert.equal(isDragGesture(0), false);
  assert.equal(isDragGesture(7.9), false);
  assert.equal(isDragGesture(8), true);
  assert.equal(isDragGesture(45), true);
});

test('counterRotationDeg cancels wheel angle to keep images upright', () => {
  for (const angle of [0, -45, -90, -180, -270, -360, 35, 128.5]) {
    assert.equal(angle + counterRotationDeg(angle), 0);
  }
  assert.equal(Object.is(counterRotationDeg(0), 0), true);
});

test('computeUprightImageBoxSize covers all wedge corners on desktop and mobile', () => {
  const cases = [
    { innerR: 95, outerR: 873, halfSpanDeg: 30, anchorR: 320, marginPx: 16 }, // 1440x900 desktop
    { innerR: 59, outerR: 265, halfSpanDeg: 30, anchorR: 165, marginPx: 12 }, // 390x844 mobile
  ];

  for (const c of cases) {
    const size = computeUprightImageBoxSize(c);
    const half = size / 2;
    const rad = (c.halfSpanDeg * Math.PI) / 180;
    const corners: Array<[number, number]> = [
      [c.innerR, 0],
      [c.outerR, 0],
      [c.innerR * Math.cos(rad), c.innerR * Math.sin(rad)],
      [c.innerR * Math.cos(rad), -c.innerR * Math.sin(rad)],
      [c.outerR * Math.cos(rad), c.outerR * Math.sin(rad)],
      [c.outerR * Math.cos(rad), -c.outerR * Math.sin(rad)],
    ];
    for (const [x, y] of corners) {
      const dist = Math.hypot(x - c.anchorR, y);
      assert.ok(half >= dist, `half ${half} must cover corner dist ${dist}`);
    }
  }
});
