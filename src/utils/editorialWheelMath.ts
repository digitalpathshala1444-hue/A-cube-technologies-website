/**
 * Pure geometry and layout math for the 6-section interactive circular service wheel.
 * Supports smooth equal distribution in resting state and Driscoll's Berry Dial–style
 * wedge expansion around the active selected segment.
 */

export interface WheelSliceGeometry {
  index: number;
  startAngleDeg: number;
  endAngleDeg: number;
  centerAngleDeg: number;
  spanDeg: number;
  innerR: number;
  outerR: number;
  isSelected: boolean;
}

/**
 * Computes angular spans and radial expansion for all `count` slices.
 * When `selectedIndex` is null, all slices share 360° evenly.
 * When a slice is selected, it smoothly expands to `selectedSpanDeg` and pops outward
 * radially by `selectedRadiusBoost`, centered at `focusAngleDeg` (default top / -90°).
 */
export function computeEditorialWheelLayout(options: {
  count: number;
  selectedIndex: number | null;
  focusAngleDeg?: number;
  baseInnerR?: number;
  baseOuterR?: number;
  selectedSpanDeg?: number;
  selectedRadiusBoost?: number;
  gapDeg?: number;
}): WheelSliceGeometry[] {
  const {
    count,
    selectedIndex,
    focusAngleDeg = -90,
    baseInnerR = 112,
    baseOuterR = 266,
    selectedSpanDeg = 104,
    selectedRadiusBoost = 24,
    gapDeg = 2.6,
  } = options;

  const safeCount = Math.max(1, count);
  const equalSpan = 360 / safeCount;

  if (selectedIndex === null || selectedIndex < 0 || selectedIndex >= safeCount) {
    return Array.from({ length: safeCount }, (_, index) => {
      const center = focusAngleDeg + index * equalSpan;
      const half = equalSpan / 2;
      return {
        index,
        startAngleDeg: center - half + gapDeg / 2,
        endAngleDeg: center + half - gapDeg / 2,
        centerAngleDeg: center,
        spanDeg: equalSpan - gapDeg,
        innerR: baseInnerR,
        outerR: baseOuterR,
        isSelected: false,
      };
    });
  }

  const clampedSelectedSpan = Math.min(200, Math.max(equalSpan, selectedSpanDeg));
  const siblingSpan = safeCount > 1 ? (360 - clampedSelectedSpan) / (safeCount - 1) : 360;

  // Build spans starting from selectedIndex at focusAngleDeg, wrapping clockwise
  const layoutByIndex: WheelSliceGeometry[] = new Array(safeCount);
  let cursor = focusAngleDeg - clampedSelectedSpan / 2;

  for (let offset = 0; offset < safeCount; offset += 1) {
    const idx = (selectedIndex + offset) % safeCount;
    const isSelected = offset === 0;
    const span = isSelected ? clampedSelectedSpan : siblingSpan;
    const startAngleDeg = cursor + gapDeg / 2;
    const endAngleDeg = cursor + span - gapDeg / 2;
    const centerAngleDeg = cursor + span / 2;

    layoutByIndex[idx] = {
      index: idx,
      startAngleDeg,
      endAngleDeg,
      centerAngleDeg,
      spanDeg: Math.max(1, span - gapDeg),
      innerR: isSelected ? baseInnerR - 6 : baseInnerR,
      outerR: isSelected ? baseOuterR + selectedRadiusBoost : baseOuterR - 10,
      isSelected,
    };

    cursor += span;
  }

  return layoutByIndex;
}

/**
 * Converts polar angle (degrees, where -90 is 12 o'clock) to SVG Cartesian point.
 */
export function polarToPoint(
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
 * Generates a crisp annular wedge path with slightly softer organic radial curves.
 */
export function buildAnnularWedgePath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const outerStart = polarToPoint(cx, cy, outerR, startAngleDeg);
  const outerEnd = polarToPoint(cx, cy, outerR, endAngleDeg);
  const innerEnd = polarToPoint(cx, cy, innerR, endAngleDeg);
  const innerStart = polarToPoint(cx, cy, innerR, startAngleDeg);
  const largeArc = Math.abs(endAngleDeg - startAngleDeg) > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * Computes upright readable label anchor position inside a wedge slice.
 */
export function getWedgeLabelPosition(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  centerAngleDeg: number,
  ratio = 0.56
): { x: number; y: number } {
  const r = innerR + (outerR - innerR) * ratio;
  return polarToPoint(cx, cy, r, centerAngleDeg);
}

/**
 * Maps a raw URL slug to a valid index in the services list (or -1 if not found).
 */
export function findServiceIndexBySlug(
  slugs: readonly string[],
  targetSlug: string | undefined
): number {
  if (!targetSlug) return -1;
  return slugs.findIndex((slug) => slug === targetSlug);
}

/**
 * Computes the positive distance along a ray from (cx, cy) at `angleDeg`
 * until it intersects the viewport rectangle [padding, width - padding] × [padding, height - padding].
 */
export function rayDistanceToViewport(
  width: number,
  height: number,
  cx: number,
  cy: number,
  angleDeg: number,
  padding = 24
): number {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);

  const minX = padding;
  const maxX = Math.max(padding + 1, width - padding);
  const minY = padding;
  const maxY = Math.max(padding + 1, height - padding);

  let bestT = Number.POSITIVE_INFINITY;

  if (dx > 1e-6) {
    const t = (maxX - cx) / dx;
    if (t > 0 && t < bestT) bestT = t;
  } else if (dx < -1e-6) {
    const t = (minX - cx) / dx;
    if (t > 0 && t < bestT) bestT = t;
  }

  if (dy > 1e-6) {
    const t = (maxY - cy) / dy;
    if (t > 0 && t < bestT) bestT = t;
  } else if (dy < -1e-6) {
    const t = (minY - cy) / dy;
    if (t > 0 && t < bestT) bestT = t;
  }

  return Number.isFinite(bestT) ? bestT : Math.min(width, height) * 0.4;
}

/**
 * Computes a visually balanced label anchor inside a full-bleed viewport wedge,
 * guaranteeing text stays clear of both the center medallion and the viewport edges.
 */
export function computeVisibleWedgeAnchor(
  width: number,
  height: number,
  cx: number,
  cy: number,
  innerR: number,
  angleDeg: number,
  fraction = 0.52,
  edgePadding = 32
): { x: number; y: number; visibleSpan: number } {
  const edgeDist = rayDistanceToViewport(width, height, cx, cy, angleDeg, edgePadding);
  const safeEdge = Math.max(innerR + 40, edgeDist);
  const visibleSpan = safeEdge - innerR;
  const r = innerR + visibleSpan * fraction;
  const pt = polarToPoint(cx, cy, r, angleDeg);
  return { x: pt.x, y: pt.y, visibleSpan };
}

/**
 * Returns a radius guaranteed to cover every corner of the viewport from (cx, cy).
 */
export function computeFullCoverageRadius(
  width: number,
  height: number,
  cx: number,
  cy: number,
  extra = 96
): number {
  const corners = [
    [0, 0],
    [width, 0],
    [0, height],
    [width, height],
  ];
  let maxDist = 0;
  for (const [x, y] of corners) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > maxDist) maxDist = d;
  }
  return maxDist + extra;
}

