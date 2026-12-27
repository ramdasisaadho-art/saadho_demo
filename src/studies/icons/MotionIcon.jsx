import { memo, useId } from 'react';
import { cx } from '#lib/cx.js';
import { box } from './marks.js';
import { art } from './motionArt.js';
import { useInkMotion } from './useInkMotion.js';
import './motion-icon.css';

/** The original class still gives the drawing its size, colour and direction. */
export const MotionIcon = memo(function MotionIcon({ drawing, place, className }) {
  const id = useId();
  const ref = useInkMotion(drawing, place);
  const social = place === 'social';
  const inner = social ? art[drawing].replaceAll('ICON_ID', id) : art[drawing];
  return (
    <svg
      ref={ref}
      className={cx('motion-icon', place, className)}
      data-drawing={drawing}
      viewBox={social ? '0 0 40 40' : box(drawing)}
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: `<g data-stroke="drawing">${inner}</g>` }}
    />
  );
});
