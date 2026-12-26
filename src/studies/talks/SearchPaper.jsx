import { Suspense, lazy, memo, useCallback, useEffect, useId, useRef, useState } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { say } from '#lib/talks/tell.js';
import { useNavGives } from '#nav/useNavGives.js';
import { EveryWord } from '#sections/Talks/find/EveryWord.jsx';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { Ways } from '#sections/Talks/find/Ways.jsx';
import { useAnswered } from '#sections/Talks/ListOrFound.jsx';
import { useArrowKeys } from './useArrowKeys.js';
import { useLeave } from './useLeave.js';
import { usePaperRoom } from './usePaperRoom.js';
import './search-paper.css';

const importFound = () => import('./SearchPaperFound.jsx');
// If it can't be fetched, the words say so
const Found = lazy(() => importFound().catch(() => ({ default: ({ words }) => <p role="status">{words.search.failed}</p> })));

/** A phone, where the paper goes up to the window's top, over the header. search-paper.css asks the same. */
const PHONE = '(max-width: 599px)';
/** Where there is room for a fourth talk. */
const TALL = '(min-width: 600px) and (min-height: 700px)';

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
  const id = useId();
  const place = useRef(null);
  const paper = useRef(null);
  const isPhone = useMediaQuery(PHONE);
  const most = useMediaQuery(TALL) ? 4 : 3;
  const isOpen = held || (finding && !search.q);
  const [own, setOwn] = useState('');
  const [total, setTotal] = useState(0);
  const [ofWays, setOfWays] = useState(false);
  // It opens empty, by whatever way it was closed
  const [was, setWas] = useState(isOpen);
  const [opened, setOpened] = useState(isOpen);
  if (was !== isOpen) {
    setWas(isOpen);
    if (isOpen) setOpened(true);
    else {
      setOwn('');
      setOfWays(false);
    }
  }
  const asked = own.trim();
  const { isAnswered, answered } = useAnswered(own);
  const onAnswer = useCallback((n) => {
    setTotal(n);
    answered();
  }, [answered]);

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
    setOfWays(false);
    if (!isOpen) open();
  };
  useLeave(place, isOpen, fold);
  const onArrow = useArrowKeys(paper, field, isOpen ? null : open);

  const shows = ofWays ? 'ways' : isAnswered ? 'found' : 'words';
  const set = ways.map((way) => way.said).filter(Boolean);

  return (
    <div className={cx('search-paper__place', isOpen && 'is-open', isAnswered && 'is-written')} ref={place} onKeyDown={onArrow}>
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
              search={{ ...search, q: isOpen ? own : search.q, type, wake: () => (search.wake(), importFound().catch(() => {})) }}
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
            <Kept while={!isOpen}>
              {opened && (
                <>
                  <div className="search-paper__rows">
                    {shows === 'words' && (
                      <ul className="search-paper__words">
                        {first.map(({ key, name, link }) => (
                          <li key={key}>
                            <a className="t-statement-m" {...link}>
                              <span>{name}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                    {shows === 'ways' && (
                      <div className="search-paper__ways arrive" id={`${id}-ways`}>
                        <Ways ways={ways} choose={choose} />
                      </div>
                    )}
                    {asked && (
                      <div hidden={shows !== 'found'}>
                        <Suspense>
                          <Found {...{ words, asked, search, choose, first, onAnswer }} within={one?.name} most={most} onMeant={type} />
                        </Suspense>
                      </div>
                    )}
                  </div>
                  <div className="search-paper__foot">
                    <EveryWord words={words} onClick={openAll} />
                    {ways.length > 0 && (
                      <button
                        type="button"
                        className={cx('search-paper__narrow', 't-body-s', set.length && 'is-set')}
                        aria-expanded={ofWays}
                        aria-controls={`${id}-ways`}
                        onClick={() => setOfWays(!ofWays)}
                      >
                        {sentence((set.length ? set : ways.map((way) => words.heads[way.key])).join(', '))}
                        <PenIcon name="down" />
                      </button>
                    )}
                    {isAnswered && total > most && <MoreLink className="search-paper__more arrive" label={say(words.search.all, { n: total })} onClick={showAll} />}
                  </div>
                </>
              )}
            </Kept>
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

/** While `while`, what it holds stays as it was last drawn: the paper folds with what stood on it. */
const Kept = memo(({ children }) => children, (_, props) => props.while);

const sentence = (text) => text[0].toUpperCase() + text.slice(1);
