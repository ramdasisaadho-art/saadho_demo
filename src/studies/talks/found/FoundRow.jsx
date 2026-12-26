import { useId } from 'react';
import { Film } from '#components/talks/Film.jsx';
import { cx } from '#lib/cx.js';
import { FoundMeta, FoundTitle } from './FoundTitle.jsx';
import { MoreSign } from './MoreSign.jsx';
import { Why } from './Why.jsx';
import './found-row.css';

/**
 * A talk that was found, in a row: its film small, beside it its title, and why it is here. Opened, the film is as wide
 * as the row and stays under the header, while what was found (children) goes by under it.
 * finds: useFinds';  film: the props of its <Film>;  sign: those of what opens it (MoreSign). The rest are the card's
 */
export function FoundRow({ talk, finds, film, sign, isOpen = false, children, ...card }) {
  const id = useId();
  return (
    <article className={cx('found-row', isOpen && 'is-open')} {...card}>
      <div className="found-row__film" data-settle="film">
        <Film {...film} />
      </div>
      <div className="found-row__words" data-settle="words">
        <FoundTitle talk={talk} marks={finds.title} role={isOpen ? 't-heading' : undefined} why={isOpen ? undefined : id} />
        {!isOpen && <Why why={finds.why} id={id} />}
        <div className="found-row__foot">
          <FoundMeta talk={talk} />
          <MoreSign more={finds.more} talk={talk} isOpen={isOpen} {...sign} />
        </div>
      </div>
      {children && <div data-settle="more">{children}</div>}
    </article>
  );
}
