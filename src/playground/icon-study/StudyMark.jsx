import { BRUSH_ICONS } from '#components/icons/brushIcons.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { box, drawing, isArrow, marks, shares } from '#studies/icons/marks.js';
import { brush } from './useIconChoices.js';

/** Site is column zero. Every other column comes from the local brush drawings. */
export function StudyMark({ name, column, share, reverse = false, size = `${marks[name].width}px` }) {
  const original = BRUSH_ICONS[isArrow(name) ? 'arrow' : 'signOut'];
  if (!column && !isArrow(name) && name !== 'exit') {
    return (
      <span style={{ '--pen': size, transform: reverse ? 'rotate(180deg)' : undefined }}>
        <PenIcon name={name} />
      </span>
    );
  }

  const art = name === 'share' && column === brush && share
    ? shares[share].art
    : column ? drawing(name, column - 1, reverse) : original.inner;
  return (
    <svg
      viewBox={column ? box(name) : original.viewBox}
      style={{
        width: size,
        height: isArrow(name) ? `calc(${size} * 0.6875)` : size,
        transform: !column && reverse ? 'scaleX(-1)' : undefined,
      }}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: art }}
    />
  );
}
