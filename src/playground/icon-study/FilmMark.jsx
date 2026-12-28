import { artOf } from '#components/icons/strokes.js';
import { films } from '#studies/icons/filmMarks.js';
import { penDrawings } from '#studies/icons/penDrawings.js';

/** before: as they were until the brush came. */
export function FilmMark({ variant, kind, size = 19 }) {
  const art = variant === 'before' ? artOf(penDrawings[kind]) : films[variant][kind];
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" fill="currentColor" fillRule="evenodd" dangerouslySetInnerHTML={{ __html: art }} />;
}
