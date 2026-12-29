import { useEffect, useState } from 'react';
import { Ink } from '#components/ink/Ink.jsx';
import { cx } from '#lib/cx.js';
import { drawn } from '#lib/motion.js';
import { Call } from '#sections/parts/Call.jsx';
import './words-foot.css';

/** One long pass of a narrow brush, from edge to edge: full where it is set down, and dry well before its end (components/ink/brush.js). */
const across = (width, height) => ({
  line: (s) => [width * s, height * (0.5 + 0.16 * Math.sin(s * 4.4 - 0.6))],
  length: width,
  breadth: (s) => height * (0.62 - 0.26 * s),
  dries: 0.42,
  hair: 0.9,
  ragged: 4,
  streak: 150,
});

/**
 * The first screen's words along its foot, so that all of the photograph is seen: the title in one line, a long stroke of the brush under it from edge
 * to edge, and under that the line and the button, side by side. The stroke is drawn once, and the title comes to its light as the brush goes by.
 * There is no small name over the title. Given what FirstWords.jsx says
 */
export function WordsFoot({ className, titleId, title, lede, cta }) {
  const [isHere, setHere] = useState(false);
  useEffect(() => {
    drawn().then(() => setHere(true));
  }, []);
  return (
    <div className={cx('words-foot', isHere && 'is-here', className)}>
      <div className="container words-foot__in">
        <h1 className="words-foot__title t-display" id={titleId}>{title}</h1>
        <div className="words-foot__stroke">
          <Ink className="words-foot__ink" draw={across} seed={5} />
        </div>
        <p className="words-foot__line t-lede">{lede}</p>
        {cta && <div className="words-foot__call"><Call cta={cta} /></div>}
      </div>
    </div>
  );
}
