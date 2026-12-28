import { cx } from '#lib/cx.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { ShortText, smallBody } from './ShortCard.jsx';
import { shortOf } from './shortWords.js';
import './short-for.css';

/** Whom it is for, when to read it and what one takes along, on a sheet of sand that rises from the card's foot. */
export function ShortFor({ article, opening, className }) {
  const { whom, when, stays } = shortOf(article);
  return (
    <ShortText article={article} opening={opening} className={cx('short-for', className)}>
      <p className="short__part t-highlight">{whom}</p>
      <ul className="short-for__rows">
        {[['time', when], ['save', stays]].map(([icon, says], i) => (
          <li key={icon} className={cx('short__part', smallBody(article.lang))} style={{ '--i': i + 1.5 }}>
            <PenIcon name={icon} />
            <span>{says}</span>
          </li>
        ))}
      </ul>
    </ShortText>
  );
}
