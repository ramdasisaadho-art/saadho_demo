/**
 * Concentric rings around a still point. `depth` 1–3 adds rings:
 * listening → receiving → transformation, each going a little deeper.
 */
export function Ripples({ depth = 1, className = '' }) {
  const rings = [13, 21, 29].slice(0, depth);
  return (
    <svg viewBox="0 0 64 64" className={`ripples ${className}`} aria-hidden="true">
      {rings.map((r, i) => (
        <circle
          key={r}
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          opacity={0.85 - i * 0.25}
          style={{ animationDelay: `${i * 0.8}s` }}
        />
      ))}
      <circle cx="32" cy="32" r="5" fill="currentColor" />
    </svg>
  );
}
