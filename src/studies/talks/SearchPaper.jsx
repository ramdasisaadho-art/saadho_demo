import { useEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { useNavGives } from '#nav/useNavGives.js';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { Still, useAnswered } from '#sections/Talks/ListOrFound.jsx';
import { SearchOnPaper, useFinds } from '#sections/Talks/bar/SearchOnPaper.jsx';
import { useArrowKeys } from '#sections/Talks/bar/useArrowKeys.js';
import { useLeave } from '#sections/Talks/bar/useLeave.js';
import { usePaperRoom } from '#sections/Talks/bar/usePaperRoom.js';
import './search-paper.css';

/** A phone, where the paper goes up to the window's top, over the header. search-paper.css asks the same. */
const PHONE = '(max-width: 599px)';

/**
 * The head's search as a folded sheet: at the press the dark field turns to paper and opens downwards, with
 * all one can look by on it: words, "Every subject", the language and the length. Written in, the first talks
 * stand on it. Nothing of the page moves. Enter, or "All 45 talks", folds it, and the page shows what is found;
 * the field then changes that, and once it is emptied it opens again.
 * The page isn't searched while the paper is open: what is written there is its own (`own`). On a phone opening
 * it is a step that Back undoes.
 * What it is given: src/sections/Talks/find/README.md, "Its parts".
 */
export function SearchPaper({ words, first, ways, search, choose, one, field, finding, held, hold, close, openAll }) {
  const place = useRef(null);
  const paper = useRef(null);
  const isPhone = useMediaQuery(PHONE);
  const isOpen = held || (finding && !search.q);
  const [own, setOwn] = useState('');
  // It opens empty, by whatever way it was closed
  const [was, setWas] = useState(isOpen);
  // How often it was: each time what is on it is drawn anew
  const [opened, setOpened] = useState(isOpen ? 1 : 0);
  if (was !== isOpen) {
    setWas(isOpen);
    if (isOpen) setOpened(opened + 1);
    else setOwn('');
  }
  const asked = own.trim();
  const { answer, answered } = useAnswered(own);
  const [Found, fetchFound] = useFinds(isOpen);

  usePaperRoom(place, paper, { isOpen, isPhone });
  useNavGives(isOpen && isPhone ? 'all' : null);

  // Folded by the phone's own Back, it lets the keyboard go too
  const byKey = useRef(false);
  useEffect(() => {
    if (isPhone && !isOpen && !byKey.current && document.activeElement === field.current) field.current.blur();
    byKey.current = false;
  }, [isPhone, isOpen, field]);

  const open = () => (isPhone ? search.open() : hold(true));
  /** by: 'press', and the keyboard leaves the field with it; on Escape it comes back to it (useLeave) */
  const fold = (by) => {
    byKey.current = by === 'key';
    if (by === 'press') document.activeElement.blur();
    else if (paper.current.contains(document.activeElement)) field.current.focus({ preventScroll: true });
    close();
  };
  const showAll = () => {
    if (!isOpen || !asked) return;
    document.activeElement.blur();
    // Emptied, it opens again
    hold(true);
    if (!finding) search.open();
    search.type(own);
  };
  const type = (q) => {
    if (finding && !isOpen) return search.type(q);
    setOwn(q);
    if (!isOpen) open();
  };
  useLeave(place, isOpen, fold);
  const onArrow = useArrowKeys(paper, field, isOpen ? null : open);

  return (
    <div className={cx('search-paper__place', isOpen && 'is-open', answer && 'is-written')} ref={place} onKeyDown={onArrow}>
      {/* A press beside it only folds it. It goes with the press, not before, or a finger would open the film under it */}
      {isOpen && <div className="search-paper__beside" onClick={() => fold('press')} />}
      <span className="search-paper__shade" />
      <div className="search-paper__sheet" ref={paper}>
        <span className="search-paper__glass" />
        <span className="search-paper__ground" />
        <div className="search-paper__on">
          <div
            className="search-paper__row"
            onClick={() => {
              if (finding) hold(true);
              else if (!isOpen) open();
              field.current.focus({ preventScroll: true });
            }}
            onSubmit={showAll}
          >
            <PenIcon name="search" />
            <SearchField
              ref={field}
              words={words}
              search={{ ...search, q: isOpen ? own : search.q, type, wake: () => (search.wake(), fetchFound()) }}
              // Every talk instead of a subject's: the paper stays open
              choose={(change) => choose(isOpen ? { ...change, q: search.q } : change)}
              subject={one}
              open={isOpen || finding}
              bare
              onClose={() => fold('key')}
              className="search-paper__field"
            />
            <button
              type="button"
              className="search-paper__stop"
              aria-label={words.search.stop}
              inert={!isOpen && !finding}
              onClick={(e) => {
                e.stopPropagation();
                // By the keyboard a press has no place
                fold(e.detail ? 'press' : 'key');
              }}
            >
              <PenIcon name="close" />
            </button>
          </div>
          <span className="search-paper__stroke" />
          <div className="search-paper__all" inert={!isOpen}>
            {/* It folds with what stood on it */}
            <Still on={!isOpen}>
              {opened > 0 && (
                <SearchOnPaper key={opened} {...{ words, first, ways, choose, search, one, asked, answer, Found }} onAnswer={answered} onType={type} onAll={showAll} onEvery={openAll} />
              )}
            </Still>
          </div>
        </div>
      </div>
      <span className="search-paper__edge" />
    </div>
  );
}
SearchPaper.root = 'search-paper';
// Half covered they would be in the way
SearchPaper.over = 'tags';
