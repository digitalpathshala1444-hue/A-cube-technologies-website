import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAnnularWedgePath,
  computeEditorialWheelLayout,
  computeFullCoverageRadius,
  computeVisibleWedgeAnchor,
  findServiceIndexBySlug,
  getWedgeLabelPosition,
  rayDistanceToViewport,
} from './editorialWheelMath';

test('computeEditorialWheelLayout divides 6 resting slices evenly around 360°', () => {
  const slices = computeEditorialWheelLayout({ count: 6, selectedIndex: null, gapDeg: 0 });
  assert.equal(slices.length, 6);
  for (const s of slices) {
    assert.equal(Math.round(s.spanDeg), 60);
    assert.equal(s.isSelected, false);
  }
  assert.equal(Math.round(slices[0].centerAngleDeg), -90);
});

test('computeEditorialWheelLayout expands selected slice and centers it at focus angle', () => {
  const slices = computeEditorialWheelLayout({
    count: 6,
    selectedIndex: 2,
    focusAngleDeg: -90,
    selectedSpanDeg: 110,
    gapDeg: 0,
  });
  assert.equal(slices[2].isSelected, true);
  assert.equal(Math.round(slices[2].spanDeg), 110);
  assert.equal(Math.round(slices[2].centerAngleDeg), -90);
  assert.ok(slices[2].outerR > slices[0].outerR);

  const totalSpan = slices.reduce((sum, s) => sum + s.spanDeg, 0);
  assert.ok(Math.abs(totalSpan - 360) < 0.01);
});

test('buildAnnularWedgePath outputs valid closed SVG arc path', () => {
  const path = buildAnnularWedgePath(300, 300, 110, 260, -120, -60);
  assert.ok(path.startsWith('M '));
  assert.ok(path.includes(' A 260 260 '));
  assert.ok(path.includes(' A 110 110 '));
  assert.ok(path.endsWith('Z'));
});

test('getWedgeLabelPosition returns coordinates along slice bisector', () => {
  const pt = getWedgeLabelPosition(300, 300, 100, 200, -90, 0.5);
  assert.ok(Math.abs(pt.x - 300) < 0.01);
  assert.ok(Math.abs(pt.y - 150) < 0.01);
});

test('findServiceIndexBySlug resolves matching slug or -1', () => {
  const slugs = ['website-development', 'app-development', 'telegram-bot-development'];
  assert.equal(findServiceIndexBySlug(slugs, 'app-development'), 1);
  assert.equal(findServiceIndexBySlug(slugs, 'unknown-service'), -1);
  assert.equal(findServiceIndexBySlug(slugs, undefined), -1);
});

test('rayDistanceToViewport returns accurate distances on non-square viewports', () => {
  const rightDist = rayDistanceToViewport(1440, 900, 720, 450, 0, 20);
  const topDist = rayDistanceToViewport(1440, 900, 720, 450, -90, 20);
  assert.ok(Math.abs(rightDist - 700) < 0.01);
  assert.ok(Math.abs(topDist - 430) < 0.01);
});

test('computeVisibleWedgeAnchor keeps anchors safely inside viewport bounds', () => {
  const anchor = computeVisibleWedgeAnchor(1440, 900, 720, 450, 90, -30, 0.52, 32);
  assert.ok(anchor.x > 720 && anchor.x < 1408);
  assert.ok(anchor.y > 32 && anchor.y < 450);
  assert.ok(anchor.visibleSpan > 150);
});

test('computeFullCoverageRadius exceeds distance to every viewport corner', () => {
  const r = computeFullCoverageRadius(1440, 900, 720, 657, 80);
  assert.ok(r > Math.hypot(720, 657));
});

