import { ENDS } from '#components/articles/look/ends.js';

/** The site's own end, or another it has, by name (design). It knows by itself when one has come to it, so before that it is only kept out of sight, and then begun anew. */
export function Now({ isHere = true, design, ...given }) {
  const End = ENDS[design];
  return (
    <div key={String(isHere)} style={isHere ? undefined : { visibility: 'hidden' }}>
      <End {...given} />
    </div>
  );
}
