import type { StrokeColorConfigType } from '../types';

/**
 * Normalizes `strokeColorConfig` for color interpolation: sorted copies of
 * the stop values/colors (never mutating the caller's array), or a single
 * static color when there is only one stop (interpolation needs two).
 */
export function getStrokeColorStops(
  strokeColorConfig: StrokeColorConfigType[] | undefined
): {
  colors: string[] | null;
  values: number[] | null;
  staticColor: string | undefined;
} {
  if (!strokeColorConfig || strokeColorConfig.length === 0) {
    return { colors: null, values: null, staticColor: undefined };
  }
  const sorted = [...strokeColorConfig].sort((a, b) => a.value - b.value);
  if (sorted.length === 1) {
    return { colors: null, values: null, staticColor: sorted[0].color };
  }
  return {
    colors: sorted.map(item => item.color),
    values: sorted.map(item => item.value),
    staticColor: undefined,
  };
}
