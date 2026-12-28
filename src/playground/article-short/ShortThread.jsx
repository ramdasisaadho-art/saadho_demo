import { cx } from '#lib/cx.js';
import { StepBead, StepThread } from '#components/icons/StepMark.jsx';
import { ShortText, smallBody } from './ShortCard.jsx';
import { aroundIn, shortOf } from './shortWords.js';
import './short-thread.css';

/** Three things one will understand, on a thread that is drawn down from one to the next; the first is said aloud, the others are quiet. */
export function ShortThread({ article, opening, className }) {
  const { lang } = article;
  return (
    <ShortText article={article} opening={opening} className={cx('short-thread', className)}>
      <p className="short-thread__name short__part t-label">{aroundIn(lang).see}</p>
      <ul className="short-thread__list">
        <li className="short-thread__run" aria-hidden="true"><StepThread stretch="down" drawn={opening.isOpen} /></li>
        {shortOf(article).see.map((thing, i) => (
          <li key={thing} className="short-thread__thing" style={{ '--i': 1 + i * 1.6 }}>
            <StepBead className="short-thread__bead short__part" />
            <p className={cx('short__part', i ? smallBody(lang) : 't-highlight')}>{thing}</p>
          </li>
        ))}
      </ul>
    </ShortText>
  );
}
