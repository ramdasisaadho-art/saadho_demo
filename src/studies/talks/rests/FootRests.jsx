import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon, PlayIcon } from '#components/icons/PenIcon.jsx';
import { ms } from '#lib/motion.js';
import { say, timeInWords } from '#lib/talks/tell.js';
import { becomes } from './becomes.js';
import { leaves } from './leaves.js';
import { MonthsRow } from './MonthsRow.jsx';
import { rise } from './rise.js';
import { nameOf, nextOf, stepTo } from './steps.js';
import { TheEnd } from './TheEnd.jsx';
import { useBySelf } from './useBySelf.js';
import { YearsRow } from './YearsRow.jsx';
import './foot-rests.css';

/** A year's name from the threshold to its films, only a little way; and one pressed further down, all the way up the page. */
const NEAR = { dur: '--dur-bloom', ease: '--ease-unfold' };
const FAR = { dur: '--dur-unfold', ease: '--ease' };

/** How many steps come by themselves before the list rests. */
const TIMES = 2;

/**
 * By itself, and then a rest. Before one comes to the foot the next films stand there, twice; then, and wherever a year
 * ends, the list rests at a threshold: the name of what comes next, large, which is what one presses. A year's name goes from
 * there to its place over its films. Under it the years, as pages are, and the months of that year that come after it: a press
 * begins there, and the name pressed goes to its place in the same way.
 * bySelf: { isOn, set(boolean) }, whether they come by themselves; left out, they don't, and nothing is said of it
 * What else it is given: src/sections/Talks/more/README.md
 */
export function FootRests({ bySelf, ...way }) {
  const { words, talks, times, link, older, first, end, total, step, isAway, isComing, narrowed, moves } = way;
  const foot = useRef(null);
  const next = nextOf(way, end);
  const to = stepTo(way, end, step);

  // How many have come by themselves since one last did something, and how many stood there before the last of them
  const own = useRef(0);
  const [had, setHad] = useState(null);
  const begins = talks[0]?.id;
  useEffect(() => {
    own.current = 0;
  }, [begins, total]);
  useBySelf(foot, bySelf?.isOn && older && !next?.begins ? () => {
    if (own.current >= TIMES * step) return;
    own.current += to - end;
    setHad(end);
    older({ to, bySelf: true });
  } : null);
  const goOn = () => {
    own.current = 0;
    setHad(null);
    older({ to });
  };

  // The name goes to its place over the talks, with the line and the count; or, of a time further off, the name pressed alone
  const pressed = useRef(null);
  const from = useRef(null);
  const goes = (time) => {
    const { onClick, ...rest } = link(time);
    return {
      ...rest,
      onClick: (e) => {
        onClick(e);
        if (!e.defaultPrevented) return;
        delete pressed.current?.dataset.goes;
        pressed.current = e.currentTarget.firstElementChild;
        pressed.current.dataset.goes = '';
      },
    };
  };
  // It has gone there, or was called back
  useEffect(() => {
    if (isAway || !pressed.current) return;
    delete pressed.current.dataset.goes;
    pressed.current = null;
  }, [isAway]);
  useLayoutEffect(() => {
    moves.current = {
      leaves: () => {
        from.current = pressed.current ? { name: placeOf(pressed.current) } : next?.begins ? partsOf(foot.current) : null;
        leaves(foot.current);
      },
      comes: (articles, how) => {
        const parts = from.current?.rule && how !== 'older' ? null : from.current;
        const head = articles[0]?.closest('section').querySelector('[data-head]');
        if (parts && head) becomes(parts, partsOf(head), parts.rule ? NEAR : FAR);
        const inSight = articles.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 1.2);
        // As soon as what stood in their place has nearly gone, while the name is still on its way: the page never stands empty
        // but for that. Only the name at a threshold lies in their way a little longer
        rise(inSight, ms(how === 'older' && parts ? '--dur-draw' : '--dur-quick'));
      },
    };
  });
  useEffect(() => () => {
    moves.current = null;
  }, [moves]);

  // All of it was there from the first: nothing goes on, and nothing ends
  if (!older && total <= step) return null;
  const year = next?.year;
  return (
    <div ref={foot}>
      {!older ? <TheEnd {...way} link={goes} isAll={!narrowed} /> : (
        <div className="foot-rests" data-part="more">
          <button type="button" className="foot-rests__press" onClick={goOn} aria-busy={isComing || undefined}>
            {next && <span className="foot-rests__on t-body-s">{isComing ? words.foot.coming : words.foot.onTo}</span>}
            {next && <span className="foot-rests__name t-display" data-becomes="name" data-goes={next.begins ? '' : undefined}>{nameOf(next.time)}</span>}
            {!next && <span className="t-heading-l">{words.list.more}</span>}
            <span className="foot-rests__rule" data-becomes="rule" data-goes={next?.begins ? '' : undefined}><Ornament name="rule-l" stretch /></span>
            <span className="foot-rests__count t-meta" data-becomes="count" data-goes={next?.begins ? '' : undefined}>
              {!next ? say(words.list.shown, { n: end, all: total }) : next.begins ? say(words.more.talks, { n: year.count }) : say(words.foot.inYear, { n: end - year.at, all: year.count, year: year.key })}
            </span>
          </button>
          {next && <YearsRow {...{ times, words }} link={goes} here={year.key} className="foot-rests__years" />}
          {next && <MonthsRow year={year} after={next.month} words={words} link={goes} className="foot-rests__months" />}
          {bySelf && (
            <button type="button" className="foot-rests__self t-meta" aria-pressed={bySelf.isOn} onClick={() => bySelf.set(!bySelf.isOn)}>
              {bySelf.isOn ? <PenIcon name="pause" /> : <PlayIcon />}
              {bySelf.isOn ? words.foot.bySelf : words.foot.notBySelf}
            </button>
          )}
        </div>
      )}
      <p className="visually-hidden" role="status">
        {had !== null && had >= first && end > had && say(words.foot.came, { n: end - had, time: timeInWords(talks.at(-1).published.slice(0, 7)) })}
      </p>
    </div>
  );
}

const placeOf = (part) => ({ part, was: part.getBoundingClientRect(), color: getComputedStyle(part).color });
const partsOf = (el) => Object.fromEntries([...el.querySelectorAll('[data-becomes]')].map((part) => [part.dataset.becomes, placeOf(part)]));
