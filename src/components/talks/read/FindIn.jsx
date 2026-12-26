import { PenIcon } from '#components/icons/PenIcon.jsx';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import './find-in.css';

/**
 * The field that finds a word in what is said in a talk. Enter goes on to the next, with Shift to the one before.
 * words, find: as a design is given them (README.md)
 * line:  without a box, on the brush's line, and with the way to the one before
 * bare:  the words alone, for a design that draws the magnifier and the line round them itself
 */
export function FindIn({ words, find, line, bare }) {
  return (
    <form
      role="search"
      className={cx('find-in', line && 'find-in--line', bare && 'find-in--bare')}
      onSubmit={(e) => {
        e.preventDefault();
        find.step(1);
      }}
    >
      {!bare && <PenIcon name="search" />}
      <input
        ref={find.field}
        className="find-in__words t-body"
        type="search"
        enterKeyHint="next"
        autoComplete="off"
        // Hindi in English letters is no mistake
        spellCheck={false}
        aria-label={words.findIn}
        placeholder={words.findIn}
        value={find.query}
        onChange={(e) => find.type(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            find.close();
          }
          if (e.key === 'Enter' && e.shiftKey) {
            e.preventDefault();
            find.step(-1);
          }
        }}
      />
      <output className="find-in__count t-meta">{find.count !== null && (find.count ? say(words.at, { n: find.at + 1, all: find.count }) : words.none)}</output>
      {line && find.count > 1 && (
        <button type="button" className="find-in__press find-in__press--before" aria-label={words.before} onClick={() => find.step(-1)}>
          <PenIcon name="down" />
        </button>
      )}
      {find.count > 1 && (
        <button type="submit" className="find-in__press" aria-label={words.next}>
          <PenIcon name="down" />
        </button>
      )}
      <button type="button" className="find-in__press" aria-label={words.stopFinding} onClick={find.close}>
        <PenIcon name="close" />
      </button>
      {line && <InkLine />}
    </form>
  );
}
