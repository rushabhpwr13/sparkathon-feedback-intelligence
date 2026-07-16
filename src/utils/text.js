/** Derive up-to-two-letter initials from a name. */
export function initials(name) {
  return (
    (name || '')
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  );
}
