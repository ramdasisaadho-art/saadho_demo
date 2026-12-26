import { PenIcon } from '#components/icons/PenIcon.jsx';
import { say } from '#lib/talks/tell.js';
import './find-in.css';

/**
 * The field that finds a word in what is said in a talk. Enter goes on to the next, with Shift to the one before.
 * words, find: as a design is given them (README.md)
 */
export function FindIn({ words, find }) {
  return (
    <form
      role="search"
      className="find-in"
      onSubmit={(e) => {
        e.preventDefault();
        find.step(1);
      }}
    >
      <PenIcon name="search" />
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
      {find.count > 1 && (
        <button type="submit" className="find-in__press" aria-label={words.next}>
          <PenIcon name="down" />
        </button>
      )}
      <button type="button" className="find-in__press" aria-label={words.stopFinding} onClick={find.close}>
        <PenIcon name="close" />
      </button>
    </form>
  );
}
