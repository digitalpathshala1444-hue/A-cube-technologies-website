/**
 * Pure polar-angle and drag-interaction math shared between the desktop
 * full-screen service wheel and the mobile bottom half service wheel.
 */

export const WHEEL_AUTO_PERIOD_SEC = 90;
export const WHEEL_AUTO_DEG_PER_SEC = -360 / WHEEL_AUTO_PERIOD_SEC; // -4 deg/s counterclockwise
export const DRAG_CLICK_THRESHOLD_PX = 8;

/**
 * Normalizes any angle in degrees to (-180, 180].
 */
export function normalizeAngleDeg(angleDeg: number): number {
  let a = ((angleDeg + 180) % 360 + 360) % 360 - 180;
  if (a <= -180) a += 360;
  return a;
}

/**
 * Shortest signed angular step (in degrees) from `fromDeg` to `toDeg`,
 * correctly handling wrap-around across ±180°.
 */
export function shortestAngleDeltaDeg(fromDeg: number, toDeg: number): number {
  return normalizeAngleDeg(toDeg - fromDeg);
}

/**
 * Returns pointer angle in degrees around center (cx, cy).
 * Matches SVG polar coordinates where -90° is 12 o'clock and 0° is 3 o'clock.
 */
export function pointerAngleDeg(
  clientX: number,
  clientY: number,
  cx: number,
  cy: number
): number {
  return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
}

/**
 * Clamps angular velocity to prevent jarring runaway flicks on fast touch swipes.
 */
export function clampAngularVelocity(degPerSec: number, maxAbs = 220): number {
  if (!Number.isFinite(degPerSec)) return 0;
  return Math.max(-maxAbs, Math.min(maxAbs, degPerSec));
}

/**
 * Exponentially decays manual drag inertia velocity over `dtSec`.
 */
export function decayAngularVelocity(
  velocityDegPerSec: number,
  dtSec: number,
  dampingPerSec = 4.6
): number {
  const next = velocityDegPerSec * Math.exp(-dampingPerSec * Math.max(0, dtSec));
  return Math.abs(next) < 0.35 ? 0 : next;
}

/**
 * Returns true once cumulative pointer displacement exceeds the click threshold,
 * preventing accidental segment selection at the end of a manual drag.
 */
export function isDragGesture(
  totalDistancePx: number,
  thresholdPx = DRAG_CLICK_THRESHOLD_PX
): boolean {
  return totalDistancePx >= thresholdPx;
}

/**
 * Returns the exact inverse rotation needed so an upright element inside a
 * rotating wheel maintains 0° screen orientation at every angle.
 */
export function counterRotationDeg(wheelRotationDeg: number): number {
  const negated = -wheelRotationDeg;
  return negated === 0 ? 0 : negated;
}

export interface UprightImageBoundsInput {
  innerR: number;
  outerR: number;
  halfSpanDeg: number;
  anchorR: number;
  marginPx?: number;
}

/**
 * Computes the minimum square side length centered at `(anchorR, 0)` that
 * completely covers every point of an annular wedge `[innerR..outerR]` with
 * angular half-width `halfSpanDeg` at ANY upright counter-rotation angle.
 * Using `xMidYMid slice` on a square guarantees full edge-to-edge coverage
 * with zero blank triangles during 360° auto-rotation or manual dragging.
 */
export function computeUprightImageBoxSize({
  innerR,
  outerR,
  halfSpanDeg,
  anchorR,
  marginPx = 12,
}: UprightImageBoundsInput): number {
  const halfRad = (Math.abs(halfSpanDeg) * Math.PI) / 180;
  const cosH = Math.cos(halfRad);
  const sinH = Math.sin(halfRad);

  const samplePoints: Array<[number, number]> = [
    [innerR, 0],
    [outerR, 0],
    [innerR * cosH, innerR * sinH],
    [innerR * cosH, -innerR * sinH],
    [outerR * cosH, outerR * sinH],
    [outerR * cosH, -outerR * sinH],
  ];

  let maxDist = 0;
  for (const [px, py] of samplePoints) {
    const d = Math.hypot(px - anchorR, py);
    if (d > maxDist) maxDist = d;
  }

  return Math.ceil(maxDist * 2 + marginPx);
}

