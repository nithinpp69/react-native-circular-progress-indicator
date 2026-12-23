import type { TextStyle } from 'react-native';

/**
 * Max width for each line of a vertically centered text stack so it stays
 * inside a circle of `innerRadius`: each line gets the circle's chord at its
 * edge farthest from the center, minus `padding` on both sides.
 */
export function getLineWidths({
  innerRadius,
  lineHeights,
  gaps,
  padding,
}: {
  innerRadius: number;
  /** Height of each line, top to bottom. */
  lineHeights: number[];
  /**
   * Space above each line after the first (`gaps[i]` sits above line i+1);
   * missing entries count as 0.
   */
  gaps: number[];
  padding: number;
}): number[] {
  const total =
    lineHeights.reduce((sum, h) => sum + h, 0) +
    gaps.reduce((sum, g) => sum + g, 0);
  let top = -total / 2;
  return lineHeights.map((height, i) => {
    if (i > 0) {
      top += gaps[i - 1] ?? 0;
    }
    const bottom = top + height;
    const far = Math.max(Math.abs(top), Math.abs(bottom));
    top = bottom;
    const half = Math.sqrt(Math.max(0, innerRadius * innerRadius - far * far));
    return Math.max(0, 2 * half - 2 * padding);
  });
}

/** Rendered line height of a single-line text style (React Native default ~1.2em). */
export function estimateLineHeight(style: TextStyle): number {
  if (style.lineHeight != null) {
    return style.lineHeight;
  }
  return (style.fontSize ?? 0) * 1.2;
}

/**
 * Explicit widths for the value prefix/suffix in 'ellipsize' mode, from their
 * natural (unconstrained) widths. The number box never shrinks; a short affix
 * keeps its natural width and a long one takes the rest; each keeps at least
 * `min(natural, minWidth)` (room for an ellipsis). When even that is wider
 * than `available`, the row keeps those minimums and is scaled to fit.
 */
export function allocateAffixWidths({
  available,
  box,
  prefix,
  suffix,
  prefixMin,
  suffixMin,
}: {
  available: number;
  box: number;
  prefix: number;
  suffix: number;
  prefixMin: number;
  suffixMin: number;
}): {
  scale: number;
  rowWidth: number;
  prefixWidth: number;
  suffixWidth: number;
} {
  const preFloor = Math.min(prefix, prefixMin);
  const sufFloor = Math.min(suffix, suffixMin);
  const required = box + preFloor + sufFloor;
  const scale = required > available ? available / required : 1;
  const rowWidth = Math.max(available, required);
  const room = rowWidth - box;

  if (prefix + suffix <= room) {
    return { scale, rowWidth, prefixWidth: prefix, suffixWidth: suffix };
  }
  const half = room / 2;
  let prefixWidth: number;
  let suffixWidth: number;
  if (prefix <= half) {
    prefixWidth = prefix;
    suffixWidth = room - prefix;
  } else if (suffix <= half) {
    suffixWidth = suffix;
    prefixWidth = room - suffix;
  } else {
    prefixWidth = half;
    suffixWidth = half;
  }
  return {
    scale,
    rowWidth,
    prefixWidth: Math.max(preFloor, prefixWidth),
    suffixWidth: Math.max(sufFloor, suffixWidth),
  };
}
