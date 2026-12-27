import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon, PlayIcon } from '#components/icons/PenIcon.jsx';
import { SwapWords } from '#components/talks/SwapWords.jsx';
import { stillOf } from '#components/talks/TalkStill.jsx';
import { say, timeInWords } from '#lib/talks/tell.js';
import { partOf } from './becomes.js';
import { lands, leaves } from './leaves.js';
import { endAll, isPassing } from './leaf.js';
import { MonthsRow } from './MonthsRow.jsx';
import { look, opens } from './opens.js';
import { nameOf, nextOf, stepTo } from './steps.js';
import { TheEnd } from './TheEnd.jsx';
import { useBySelf } from './useBySelf.js';
import { useComesUp } from './useComesUp.js';
import { useWholeRow } from './useWholeRow.js';
import { YearsRow } from './YearsRow.jsx';
import './foot-rests.css';

/** How many steps come by themselves before the list rests. */
const TIMES = 2;
/** How many of the films it brings are in sight at once, at most. */
const SOON = 6;

/**
 * By itself, and then a rest. Before one comes to the foot the next films stand there, twice; then, and wherever a year
 * ends, the list rests at a threshold: the name of what comes next, large, which is what one presses. A year's name goes from
 * there to its place over its films. Under it the years, as pages are, and the months of that year that come after it: a press
 * begins there, and the name pressed goes to its place in the same way.
 * bySelf: { isOn, set(boolean) }, whether they come by themselves; left out, they don't, and nothing is said of it
 * What else it is given: src/sections/Talks/more/README.md
 */
export function FootRests({ bySelf, ...way }) {
  const { words, talks, times, link, older, first, end, total, step, all, isComing, narrowed, moves } = way;
  const foot = useRef(null);
  const next = nextOf(way, end);
  const year = next?.year;
  const to = stepTo(way, end, step);

  // How many have come by themselves since one last did something, and how many stood there before the last of them
  const own = useRef(0);
  const [had, setHad] = useState(null);
  const begins = talks[0]?.id;
  useEffect(() => {
    own.current = 0;
  }, [begins, total]);
  // Not while they are still being fetched: they would come when one stands there already
  const areHere = all.length >= total;
  useBySelf(foot, bySelf?.isOn && older && areHere && !next?.begins ? () => {
    if (own.current >= TIMES * step || isPassing()) return;
    own.current += to - end;
    setHad(end);
    older({ to, bySelf: true });
  } : null);
  const rest = next && !next.begins ? year.at + year.count - end : 0;
  useWholeRow(foot, older && areHere && rest ? (count) => older({ to: end + Math.min(count, rest), bySelf: true }) : null, `${begins} ${end} ${areHere}`);
  const goOn = () => {
    if (isComing) return;
    own.current = 0;
    setHad(null);
    older({ to });
  };

  // Of a time further off, the name pressed goes to its place over the films by itself
  const pressed = useRef(null);
  const from = useRef(null);
  const goes = (time) => {
    const { onClick, ...rest } = link(time);
    return {
      ...rest,
      onClick: (e) => {
        pressed.current = e.currentTarget.firstElementChild;
        pressed.current.dataset.goes = '';
        onClick(e);
        // It is in the likeness that it is missing
        delete pressed.current.dataset.goes;
        pressed.current = null;
      },
    };
  };
  useLayoutEffect(() => {
    if (!foot.current) return;
    // While they are awaited it says so, and it is from there that the list opens
    if (isComing && talks.length) from.current = look(foot.current);
    moves.current = {
      leaves: (how) => {
        if (how === 'older') from.current = look(foot.current);
        else {
          from.current = pressed.current && partOf(pressed.current);
          leaves(foot.current.closest('[data-list]'));
        }
      },
      comes: (articles, how) => {
        if (how === 'older') opens(foot.current, from.current, articles, headOf(articles[0]));
        else lands(articles, from.current, foot.current);
      },
    };
  });
  useEffect(() => {
    window.addEventListener('popstate', endAll);
    return () => {
      window.removeEventListener('popstate', endAll);
      endAll();
      moves.current = null;
    };
  }, [moves]);

  // The pictures of the films it brings first are there before the press
  const up = useRef(null);
  useComesUp(up, () => all.slice(end, end + SOON).forEach((talk) => (new Image().src = stillOf(talk))));

  // All of it was there from the first: nothing goes on, and nothing ends
  if (!older && total <= step) return null;
  return (
    <div ref={foot} className="foot-rests-place">
      {!older ? <TheEnd {...way} link={goes} isAll={!narrowed} /> : (
        <div className="foot-rests" data-part="more" ref={up}>
          <button type="button" className="foot-rests__press" onClick={goOn} aria-busy={isComing || undefined}>
            <span className="foot-rests__light" />
            {next && <span className="foot-rests__on t-body-s"><SwapWords words={words.foot.onTo} others={words.foot.coming} isOther={isComing} centred /></span>}
            {next && <span className="foot-rests__name t-display" data-becomes="name">{nameOf(next.time)}</span>}
            {!next && <span className="t-heading-l"><SwapWords words={words.list.more} others={words.foot.coming} isOther={isComing} centred /></span>}
            <span className="foot-rests__rule" data-becomes="rule"><Ornament name="rule-l" stretch /></span>
            <span className="foot-rests__count t-meta">
              {!next ? say(words.list.shown, { n: end, all: total }) : next.begins ? say(words.more.talks, { n: year.count }) : say(words.foot.inYear, { n: end - year.at, all: year.count, year: year.key })}
            </span>
          </button>
          {next && <YearsRow {...{ times, words }} link={goes} here={year.key} className="foot-rests__years" />}
          {next && <MonthsRow year={year} after={next.month} words={words} link={goes} className="foot-rests__months" />}
          {bySelf && (
            <div className="foot-rests__self">
              <button type="button" role="switch" aria-checked={bySelf.isOn} aria-label={words.foot.bySelf} className="foot-rests__switch t-meta" onClick={() => bySelf.set(!bySelf.isOn)}>
                <span className="foot-rests__sign"><PenIcon name="pause" /><PlayIcon /></span>
                <SwapWords words={words.foot.bySelf} others={words.foot.notBySelf} isOther={!bySelf.isOn} />
              </button>
            </div>
          )}
        </div>
      )}
      <p className="visually-hidden" role="status">
        {had !== null && had >= first && end > had && say(words.foot.came, { n: end - had, time: timeInWords(talks.at(-1).published.slice(0, 7)) })}
      </p>
    </div>
  );
}

/** What stands over the first of the films that came: its year's head, or the name that stays where one went on (RestMarks). */
function headOf(article) {
  const chapter = article.closest('section');
  const at = [...chapter.querySelectorAll('article')].indexOf(article);
  return chapter.querySelector(at ? `[data-at="${at}"]` : '[data-head]');
}
