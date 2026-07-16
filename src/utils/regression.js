/** Simple ordinary-least-squares linear fit of CSAT against response rate. */

export function linearFit(points) {
  const n = points.length;
  const sx = points.reduce((s, p) => s + p.rate, 0);
  const sy = points.reduce((s, p) => s + p.csat, 0);
  const sxx = points.reduce((s, p) => s + p.rate * p.rate, 0);
  const sxy = points.reduce((s, p) => s + p.rate * p.csat, 0);
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const a = (sy - b * sx) / n;
  return { a, b };
}

/** Predict CSAT (clamped to 1–5) for a given response rate. */
export function predictCsat(rate, points) {
  const { a, b } = linearFit(points);
  return Math.max(1, Math.min(5, a + b * rate));
}
