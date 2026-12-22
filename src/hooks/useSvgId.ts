import { useId } from 'react';

/**
 * Generates a unique, SVG-id-safe identifier for this component instance.
 *
 * `React.useId()` returns a string such as `:r0:`, which contains
 * characters (colons) that are invalid inside an SVG `id`/`url(#...)`
 * reference. This strips everything outside `[A-Za-z0-9_-]` and prefixes
 * the result, so that multiple `CircularProgress` instances rendered in the
 * same tree never collide on (or clobber one another's) `<LinearGradient>`
 * / `<Mask>` id (https://github.com/nithinpp69/react-native-circular-progress-indicator/issues/98,
 * /102).
 */
export default function useSvgId(prefix: string): string {
  const id = useId();
  const sanitized = id.replace(/[^A-Za-z0-9_-]/g, '');
  return `${prefix}${sanitized}`;
}
