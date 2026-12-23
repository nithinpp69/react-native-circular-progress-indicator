// Pure geometry helpers for the progress circle SVG. Kept dependency-free
// and marked 'worklet' so they can be called from the UI thread inside
// `useAnimatedProps` as well as from plain JS.

export function getStrokeWidth(
  activeStrokeWidth: number,
  inActiveStrokeWidth: number
): number {
  'worklet';

  return Math.max(activeStrokeWidth, inActiveStrokeWidth);
}

export function getCircleRadius(radius: number, strokeWidth: number): number {
  'worklet';

  return Math.max(0, radius - strokeWidth / 2);
}

export function getCircumference(circleRadius: number): number {
  'worklet';

  return 2 * Math.PI * circleRadius;
}

export function getProgressFraction(
  value: number,
  initialValue: number,
  maxValue: number
): number {
  'worklet';

  let denominator = Math.max(initialValue, maxValue);
  denominator = denominator <= 0 ? 1 : denominator;
  const fraction = value / denominator;
  if (Number.isNaN(fraction)) {
    return 0;
  }
  return Math.min(1, Math.max(0, fraction));
}

export function getDashArray(
  circumference: number,
  count: number,
  width: number,
  sweep = 360
): string | undefined {
  'worklet';

  if (!(count > 0 && width > 0)) {
    return undefined;
  }
  if (sweep >= 360) {
    // Full ring: the pattern wraps around, so there are `count` gaps.
    const gap = Math.max(0, (circumference - count * width) / count);
    return `${width} ${gap}`;
  }
  // Partial arc: dashes sit at both ends, so `count - 1` gaps share the arc.
  const arcLength = (circumference * sweep) / 360;
  const gap = Math.max(
    0,
    count > 1 ? (arcLength - count * width) / (count - 1) : arcLength - width
  );
  return `${width} ${gap}`;
}

/** Clamps `arcSweepAngle` to [0, 360]; non-numbers mean a full ring. */
export function getArcSweep(arcSweepAngle: number): number {
  'worklet';

  if (Number.isNaN(arcSweepAngle)) {
    return 360;
  }
  return Math.min(360, Math.max(0, arcSweepAngle));
}

/**
 * Where the arc begins, in degrees clockwise from 12 o'clock. A full ring
 * starts at 12 o'clock; a partial arc is symmetric with its gap centered at
 * 6 o'clock and begins at the gap's left end.
 */
export function getArcStartAngle(sweep: number): number {
  'worklet';

  return sweep >= 360 ? 0 : 180 + (360 - sweep) / 2;
}

export function getArcLength(circumference: number, sweep: number): number {
  'worklet';

  return (circumference * sweep) / 360;
}

/**
 * Dash offset that draws the first `fraction` of an arc of `arcLength`,
 * with a `[arcLength, circumference]` dash pattern starting at the arc's
 * start. Counter-clockwise rings are mirrored instead of offset differently.
 */
export function getArcDashoffset(arcLength: number, fraction: number): number {
  'worklet';

  return arcLength - arcLength * fraction;
}

/**
 * Offset of the progress arc's tip from the ring center, in screen
 * coordinates (y grows downward). Progress starts at the arc's start (12
 * o'clock for a full ring) and moves clockwise; counter-clockwise rings are
 * the horizontal mirror. `rotation` is the ring rotation in degrees
 * (clockwise), matching the `rotation` prop.
 */
export function getThumbOffset(
  fraction: number,
  clockwise: boolean,
  circleRadius: number,
  rotation: number,
  sweep = 360
): { x: number; y: number } {
  'worklet';
  const fromTop = getArcStartAngle(sweep) + fraction * sweep;
  const angle = -Math.PI / 2 + (fromTop * Math.PI) / 180;
  const x = circleRadius * Math.cos(angle) * (clockwise ? 1 : -1);
  const y = circleRadius * Math.sin(angle);
  const rot = (rotation * Math.PI) / 180;
  return {
    x: x * Math.cos(rot) - y * Math.sin(rot),
    y: x * Math.sin(rot) + y * Math.cos(rot),
  };
}
