/**
 * Pure geometry and angle helpers for the interactive 12-segment 3D Service Wheel.
 */

export function normalizeAngleDeg(deg: number): number {
  const mod = ((deg % 360) + 360) % 360;
  return mod >= 180 ? mod - 360 : mod;
}

/**
 * Returns the shortest signed delta in degrees in [-180, 180) from currentDeg to targetDeg.
 */
export function shortestAngleDeltaDeg(fromDeg: number, toDeg: number): number {
  return normalizeAngleDeg(toDeg - fromDeg);
}

/**
 * Angle (in degrees, where 0 is 3 o'clock and -90 is 12 o'clock) of a segment center
 * when the wheel rotation is 0.
 */
export function getSegmentBaseAngleDeg(index: number, count: number): number {
  const safeCount = Math.max(1, count);
  const step = 360 / safeCount;
  return -90 + index * step;
}

/**
 * Returns the wheel rotation angle that places segment `index` at `focusAngleDeg` (default top / -90°).
 */
export function computeSegmentFocusRotation(
  index: number,
  count: number,
  focusAngleDeg = -90
): number {
  const base = getSegmentBaseAngleDeg(index, count);
  return normalizeAngleDeg(focusAngleDeg - base);
}

/**
 * Finds the segment index closest to `focusAngleDeg` given the current wheel rotation.
 */
export function getNearestSegmentIndex(
  wheelRotationDeg: number,
  count: number,
  focusAngleDeg = -90
): number {
  const safeCount = Math.max(1, count);
  let bestIdx = 0;
  let bestDist = Infinity;

  for (let i = 0; i < safeCount; i++) {
    const worldAngle = getSegmentBaseAngleDeg(i, safeCount) + wheelRotationDeg;
    const dist = Math.abs(shortestAngleDeltaDeg(worldAngle, focusAngleDeg));
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }

  return bestIdx;
}

/**
 * Converts polar coordinates (degrees, where -90 is top) to Cartesian SVG coordinates.
 */
export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

/**
 * Produces an annular wedge SVG path string between innerR and outerR for a ring segment.
 */
export function computeArcSegmentPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const outerStart = polarToCartesian(cx, cy, outerR, startAngleDeg);
  const outerEnd = polarToCartesian(cx, cy, outerR, endAngleDeg);
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngleDeg);
  const innerStart = polarToCartesian(cx, cy, innerR, startAngleDeg);
  const largeArc = Math.abs(endAngleDeg - startAngleDeg) > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(3)} ${outerStart.y.toFixed(3)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x.toFixed(3)} ${outerEnd.y.toFixed(3)}`,
    `L ${innerEnd.x.toFixed(3)} ${innerEnd.y.toFixed(3)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x.toFixed(3)} ${innerStart.y.toFixed(3)}`,
    'Z',
  ].join(' ');
}

/**
 * Computes pointer angle in degrees relative to the center of an element.
 */
export function computePointerAngleDeg(
  clientX: number,
  clientY: number,
  centerX: number,
  centerY: number
): number {
  return (Math.atan2(clientY - centerY, clientX - centerX) * 180) / Math.PI;
}

/**
 * Snaps an arbitrary accumulated wheel rotation to the nearest segment detent
 * using shortest-path delta so the dial locks crisply after user drag gestures.
 */
export function computeSnappedWheelRotation(
  currentRotationDeg: number,
  count: number,
  focusAngleDeg = -90
): number {
  const nearestIdx = getNearestSegmentIndex(currentRotationDeg, count, focusAngleDeg);
  const targetNormalized = computeSegmentFocusRotation(nearestIdx, count, focusAngleDeg);
  return currentRotationDeg + shortestAngleDeltaDeg(currentRotationDeg, targetNormalized);
}
