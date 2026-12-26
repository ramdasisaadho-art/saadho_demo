import { Marked } from '#components/talks/Marked.jsx';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import './why.css';

/** About how many letters are quoted, and how many of them before the word: on a phone they are two lines, whole. */
const SHORT = { most: 70, before: 24 };

/**
 * Why a talk is here, in one form whatever was found: the kind of place in a few words, and what was found there.
 * why: as findsOf gives it;  id: for the title to be described by;  children: what stands on the first line's end
 * That the word is in the title is seen in the title, so there it isn't said again. (says: it is, where the card
 * has no other title that is lit)
 */
export function Why({ why: { kind, name, text, marks }, id, says = kind !== 'title', role = 't-body-s', length = SHORT, className, children }) {
  return (
    <div className={cx('why', className)}>
      <p className="why__name t-meta" id={id}>
        {name}
        {says && <span className="visually-hidden">: {text}</span>}
      </p>
      {children}
      {says && (
        <p className={cx('why__text', role)} lang={langOf(text)} aria-hidden="true">
          <Marked text={text} marks={marks} {...length} />
        </p>
      )}
    </div>
  );
}
