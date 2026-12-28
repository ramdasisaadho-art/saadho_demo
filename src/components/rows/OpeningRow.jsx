import { useId, useLayoutEffect, useRef } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { isPlainClick } from '#lib/links.js';
import { settle } from './settle.js';
import './opening-row.css';

const asItIs = (drawn) => drawn;

/**
 * A row that opens where it stands: a small square of its picture, its title and one small line; open, the whole picture, and all that is
 * told of it. It folds by the same press, or by Esc. It stands with others in a list (its parent's children), which make room for it, as all
 * under the list does. What fills it: a talk (talks/rows/TalkOpening.jsx), an article (articles/ArticleOpening.jsx).
 * title, lang, href: its name, and where that leads;  turnLabel: what its sign does, read aloud, in turnLang
 * picture:  16:9, whole;  tint: its place's colour;  box: a ref to what it lies in;  signs: a selector for what on it keeps its size (settle.js)
 * over:     what lies on the closed row's square, which is no button by itself
 * line:     the words of its small line;  under(line): draws that line, and what stands with it or in its place
 * children: what is told of it, once it is open
 * open, onTurn(): useOpenRows's;  onFold(): as it folds;  isUp: Esc isn't the row's now
 * clears:   as it opens it comes out from behind what stays at the head of the page (settle.js)
 */
export function OpeningRow({ title, lang, href, turnLabel, turnLang, picture, tint, box, signs, over, line, under = asItIs, open, onTurn, onFold, isUp, clears, className, children, ...rest }) {
  const about = useId();
  const card = useRef(null);
  const button = useRef(null);
  useLayoutEffect(() => arrives(card.current), []);

  function turn() {
    // What had the keyboard's focus may be about to go
    if (open) button.current.focus({ preventScroll: true });
    settle(
      card.current,
      () => {
        onTurn();
        if (open) onFold?.();
      },
      [],
      { stays: true, clears, passes: true, signs },
    );
  }

  return (
    <article
      className={cx('opening-row', open && 'is-open', className)}
      ref={card}
      {...rest}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open || isUp) return;
        e.stopPropagation();
        turn();
      }}
    >
      <div className="opening-row__film" data-settle="film" data-becomes-film data-rises style={{ '--tint': tint }} inert={!open}>
        <div className="opening-row__box" ref={box}>
          {picture}
        </div>
      </div>
      {over}
      <div className="opening-row__text" data-settle="words" data-rises data-lights="1">
        <div className="opening-row__head">
          <h2 className={cx('opening-row__title', open ? 't-heading' : 't-statement-s')}>
            <a
              href={href}
              lang={lang}
              onClick={(e) => {
                // A hand on a row opens it; the keyboard (no click of a hand, so detail is 0) follows the link
                if (open || !e.detail || !isPlainClick(e)) return;
                e.preventDefault();
                turn();
              }}
            >
              {title}
            </a>
          </h2>
          <button type="button" className="opening-row__turn" ref={button} aria-expanded={open} aria-controls={about} onClick={turn}>
            <PenIcon name="down" />
            <span className="visually-hidden" lang={turnLang}>
              {turnLabel}: {title}
            </span>
          </button>
        </div>
        {under(<p className="opening-row__meta t-meta">{line}</p>)}
        <div className="opening-row__more" id={about} hidden={!open}>
          {children}
        </div>
      </div>
    </article>
  );
}
