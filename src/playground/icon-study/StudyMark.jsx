import { artOf } from '#components/icons/strokes.js';
import { box, drawing, isArrow, marks, shares } from '#studies/icons/marks.js';
import { penDrawings, softArrow, softDoor } from '#studies/icons/penDrawings.js';
import { brush } from './useIconChoices.js';

/** The first column: as they were before the brush. */
const before = { ...penDrawings, forward: softArrow, step: softArrow, exit: softDoor };

export function StudyMark({ name, column, share, reverse = false, size = `${marks[name].width}px` }) {
  const turn = name === 'down' ? 'rotate(180deg)' : 'scaleX(-1)';
  const art = name === 'share' && column === brush && share
    ? shares[share].art
    : column ? drawing(name, column - 1, reverse) : artOf(before[name]);
  return (
    <svg
      viewBox={box(name)}
      style={{
        width: size,
        height: isArrow(name) ? `calc(${size} * 0.6875)` : size,
        transform: !column && reverse ? turn : undefined,
      }}
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: art }}
    />
  );
}
