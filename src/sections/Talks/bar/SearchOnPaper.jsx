import { useEffect, useId, useState } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { say } from '#lib/talks/tell.js';
import { useFetched } from '#lib/useFetched.js';
import { EveryWord } from '../find/EveryWord.jsx';
import { Ways } from '../find/Ways.jsx';
import './search-on-paper.css';

// If it can't be fetched, the words say so
const importFound = () =>
  import('./SearchPaperFound.jsx').catch(() => ({ default: ({ words }) => <p className="t-body-s" role="status">{words.search.failed}</p> }));

/** What shows the first of what is found, fetched by the time the paper is open: [Found, fetchFound]. */
export function useFinds(isOpen) {
  const [Found, fetchFound] = useFetched(importFound);
  useEffect(() => {
    if (isOpen) fetchFound();
  }, [isOpen, fetchFound]);
  return [Found, fetchFound];
}

/* TODO(code, low): no page of the site has this any more, only studies and the playground. The same is true of SearchPaperFound.jsx, useArrowKeys.js and usePaperRoom() here, of ../find/{PlaceLines, PlaceWords,
   SearchNight, TagsPlaces}.jsx, useRoomOpens.js and useRowTurns.js, and of ../found/FoundTalk.jsx. Move them, with their CSS, to studies/talks (roomUnder and useHeldPage stay):
   who works on the site then reads only what the site has. */
/** Where there is room for a fourth talk. */
const TALL = '(min-width: 600px) and (min-height: 700px)';

/**
 * What stands on a search's paper under its field: words to look by, or the first of what is found, and at the foot
 * "Every subject", the language and the length, and the way to all that is found. The paper is its parent's: it says
 * `is-open` while it is, and how far in the words stand, --pad.
 * asked:    the words, trimmed;  answer, onAnswer: the last answer to them (useAnswered)
 * Found:    useFinds';  one: what the search stays in, or null
 * onType(words): search for these;  onAll(): show all of them in the page;  onEvery(e): every subject
 * words, first, ways, choose, search: the head's own (find/README.md)
 */
export function SearchOnPaper({ words, first, ways, choose, search, one, asked, answer, Found, onAnswer, onType, onAll, onEvery }) {
  const id = useId();
  const most = useMediaQuery(TALL) ? 4 : 3;
  const [ofWays, setOfWays] = useState(false);
  // Written on, it is what is found that one wants to see
  const [was, setWas] = useState(asked);
  if (was !== asked) {
    setWas(asked);
    setOfWays(false);
  }
  const total = answer?.counts?.all ?? 0;
  const shows = ofWays ? 'ways' : answer ? 'found' : 'words';
  const set = ways.map((way) => way.said).filter(Boolean);
  return (
    <>
      <div className="on-paper__rows no-bar" data-scrolls>
        {shows === 'words' && (
          <ul className="on-paper__words">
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
          <div className="on-paper__ways arrive" id={`${id}-ways`}>
            <Ways ways={ways} choose={choose} />
          </div>
        )}
        {asked && Found && (
          <div hidden={shows !== 'found'}>
            <Found {...{ words, asked, search, choose, first, onAnswer }} within={one?.name} most={most} onMeant={onType} />
          </div>
        )}
      </div>
      <div className="on-paper__foot">
        <EveryWord words={words} onClick={onEvery} />
        {ways.length > 0 && (
          <button
            type="button"
            className={cx('on-paper__narrow', 't-body-s', set.length && 'is-set')}
            aria-expanded={ofWays}
            aria-controls={`${id}-ways`}
            onClick={() => setOfWays(!ofWays)}
          >
            {sentence((set.length ? set : ways.map((way) => words.heads[way.key])).join(', '))}
            <PenIcon name="down" />
          </button>
        )}
        {total > most && <MoreLink className="on-paper__more arrive" label={say(words.search.all, { n: total })} onClick={onAll} />}
      </div>
    </>
  );
}

const sentence = (text) => text[0].toUpperCase() + text.slice(1);
