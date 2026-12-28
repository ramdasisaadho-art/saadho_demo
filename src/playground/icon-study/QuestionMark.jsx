/** One of the stills of questionMarks.js: two shapes, in ink and in gold, or a whole drawing. */
export function QuestionMark({ mark, size }) {
  const still = { 'aria-hidden': true, width: size, height: size, viewBox: '0 0 32 32', fill: 'currentColor', fillRule: 'evenodd' };
  if (mark.art) return <svg {...still} dangerouslySetInnerHTML={{ __html: mark.art }} />;
  return (
    <svg {...still}>
      <path d={mark.ink} />
      <path d={mark.gold} fill="var(--pigment-gold)" />
    </svg>
  );
}
