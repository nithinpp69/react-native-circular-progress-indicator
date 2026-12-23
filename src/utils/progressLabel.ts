/**
 * Returns the longest formatted label among `values`, used to size the
 * progress value box so it never has to grow while the number animates.
 * Ties keep the first label.
 */
export function getWidestLabel(
  format: (v: number) => number | string,
  values: number[]
): string {
  return values
    .map(v => `${format(v)}`)
    .reduce((widest, label) => (label.length > widest.length ? label : widest));
}
