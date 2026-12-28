import { Marked } from '#components/talks/Marked.jsx';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import { useCutToFit } from '#sections/Talks/found/useCutToFit.js';
import './why.css';

/** How much of what is quoted stands before the word. */
const BEFORE = 0.36;

/**
 * Why a talk is here, in one form whatever was found: the kind of place in a few words, and under it what was found
 * there, two lines at most, the word lit. That the word is in the title is seen in the title, so there it isn't said again.
 * why:      useFinds'
 * id:       for the title beside it to be described by (FoundTitle)
 * role:     the type of what was found
 * most:     about how many letters are quoted at the most, fewer where its lines are short
 * children: what stands at the end of the first line
 */
export function Why({ why: { kind, name, text, marks }, id, role = 't-body-s', most = 84, className, children }) {
  return (
    <div className={cx('why', className)}>
      <p className="why__name t-meta" id={id}>
        {name}
      </p>
      {children}
      {kind !== 'title' && <Found {...{ text, marks, role, most }} id={id && `${id}-found`} />}
    </div>
  );
}

function Found({ text, marks, role, most, id }) {
  const cut = useCutToFit(text, most);
  return (
    <p className={cx('why__found', role)} id={id} lang={langOf(text)}>
      <span className="why__text" ref={cut.ref}>
        <Marked text={text} marks={marks} most={cut.most} before={Math.round(cut.most * BEFORE)} />
      </span>
    </p>
  );
}
