const COLORS = {
  TRANSPARENT: 'transparent',
  GREEN: '#2ecc71',
  BLACK_30: 'rgba(0,0,0,0.3)',
  WHITE: '#ffffff',
};

export default COLORS;

const RGBA_PATTERN =
  /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/i;
const HEX8_PATTERN = /^#([0-9a-f]{6})([0-9a-f]{2})$/i;

/**
 * Splits a color string with an embedded alpha channel (`rgba(...)` or
 * 8-digit hex) into an opaque color and a separate opacity, for use with
 * svg `<Stop stopColor stopOpacity>` where the two need to be set
 * independently to animate/compose reliably. Colors without an alpha
 * channel are passed through unchanged with opacity 1.
 */
export function splitColorAlpha(color: string): {
  color: string;
  opacity: number;
} {
  const rgbaMatch = color.match(RGBA_PATTERN);
  if (rgbaMatch) {
    const [, r, g, b, a] = rgbaMatch;
    return { color: `rgb(${r}, ${g}, ${b})`, opacity: Number(a) };
  }

  const hex8Match = color.match(HEX8_PATTERN);
  if (hex8Match) {
    const [, rgb, alpha] = hex8Match;
    return { color: `#${rgb}`, opacity: parseInt(alpha, 16) / 255 };
  }

  return { color, opacity: 1 };
}
