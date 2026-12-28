import { useId } from 'react';
import { cx } from '#lib/cx.js';
import '#components/ink/ink.css';
import './great-mark.css';

/**
 * A very large quotation mark painted with a full brush, one touch after the other. Its parent gives it its place, its colour, and
 *   --sign       how wide 100 of a touch's own units are
 *   --mark-body  how dense its paint lies at the foot;  --mark-tail: and at the tip
 *   --sign-at    when the first touch is put down;  --sign-next: how long after it the second is;  --sign-takes: how long each takes
 * touches   its touches (painted(), touch.js), from left to right
 * step      how far it is from one to the next, in the same units
 * way       which way it is uncovered (components/ink/ink.css)
 * isClosing it stands on its head, as the one that closes does
 */
export function GreatMark({ touches, step = 0, way = 'up', isClosing, className }) {
  const id = useId();
  const last = touches.at(-1);
  return (
    <span className={cx('great-mark', isClosing && 'great-mark--closing', className)} style={{ '--w': step * (touches.length - 1) + last.width, '--h': last.height }} aria-hidden="true">
      {touches.map(({ width, height, body, thin, gold }, i) => (
        <span key={i} className="ink great-mark__touch" data-way={way} style={{ '--nth': i, '--x': i * step, '--wide': width }}>
          <svg className="ink__paint" viewBox={`0 0 ${width} ${height}`}>
            <linearGradient id={`${id}${i}`} x1="0" y1="1" x2="0.25" y2="0">
              <stop className="great-mark__foot" offset="0.15" />
              <stop className="great-mark__tip" offset="0.9" />
            </linearGradient>
            <path d={body} fill={`url(#${id}${i})`} />
            <path className="ink__thin" d={thin} />
            {gold && <path className="ink__gold" d={gold} />}
          </svg>
        </span>
      ))}
    </span>
  );
}
