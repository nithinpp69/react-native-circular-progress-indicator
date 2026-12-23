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

export function getStrokeDashoffset(
  circumference: number,
  fraction: number,
  clockwise: boolean
): number {
  'worklet';

  return clockwise
    ? circumference - circumference * fraction
    : circumference + circumference * fraction;
}

export function getDashArray(
  circumference: number,
  count: number,
  width: number
): string | undefined {
  'worklet';

  if (!(count > 0 && width > 0)) {
    return undefined;
  }
  const gap = Math.max(0, (circumference - count * width) / count);
  return `${width} ${gap}`;
}

/**
 * Offset of the progress arc's tip from the ring center, in screen
 * coordinates (y grows downward). Progress starts at 12 o'clock and moves
 * clockwise unless `clockwise` is false; `rotation` is the ring rotation in
 * degrees (clockwise), matching the `rotation` prop.
 */
export function getThumbOffset(
  fraction: number,
  clockwise: boolean,
  circleRadius: number,
  rotation: number
): { x: number; y: number } {
  'worklet';
  const sweep = (clockwise ? 1 : -1) * fraction * 2 * Math.PI;
  const angle = -Math.PI / 2 + sweep + (rotation * Math.PI) / 180;
  return {
    x: circleRadius * Math.cos(angle),
    y: circleRadius * Math.sin(angle),
  };
}
