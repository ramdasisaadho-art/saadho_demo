import { useLayoutEffect, useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon, PlayIcon } from '#components/icons/PenIcon.jsx';
import { ms, token } from '#lib/motion.js';
import { say } from '#lib/talks/tell.js';
import { becomes } from './becomes.js';
import { rise } from './rise.js';
import { nameOf, nextOf, yearOf } from './steps.js';
import { TheEnd } from './TheEnd.jsx';
import { useBySelf } from './useBySelf.js';
import { YearsRow } from './YearsRow.jsx';
import './foot-rests.css';

/** How often films come by themselves before the list rests. */
const TIMES = 2;

/**
 * By itself, and then a rest. Before one comes to the foot the next films stand there, twice; then, and wherever a year
 * ends, the list rests at a threshold: the name of what comes next, large, which is what one presses. A year's name goes from
 * there to its place over its films. Under it the years, as pages are.
 * comes: they come by themselves;  headOf(time): the name over a chapter's talks
 * What else it is given: src/sections/Talks/more/README.md, useListHere.js
 */
export function FootRests({ comes, isComing, headOf, ...way }) {
  const { words, times, link, older, first, end, total } = way;
  const foot = useRef(null);
  const [isOn, setOn] = useState(true);
  const own = useRef(0);
  const next = nextOf(way, end);
  useBySelf(foot, comes && isOn && older && !next?.begins ? () => {
    if (own.current >= TIMES) return;
    own.current += 1;
    older({ bySelf: true });
  } : null);

  // The name goes to its place over the talks, with the line and the count; or a year's alone, from the line of years
  const went = useRef(null);
  const goOn = () => {
    own.current = 0;
    went.current = next?.begins ? { time: next.time, parts: partsOf(foot.current) } : null;
    older();
  };
  const goes = (time) => {
    const { href, onClick } = link(time);
    return {
      href,
      onClick: (e) => {
        const name = e.currentTarget.firstElementChild;
        onClick(e);
        if (!e.defaultPrevented) return;
        own.current = 0;
        name.dataset.goes = '';
        went.current = { time, parts: { name: placeOf(name) } };
      },
    };
  };
  useLayoutEffect(() => {
    if (!went.current) return;
    const { time, parts } = went.current;
    went.current = null;
    delete parts.name.part.dataset.goes;
    const head = headOf(time);
    if (head) becomes(parts, partsOf(head), parts.rule ? '--ease-unfold' : '--ease');
    // Only once the list is another
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, end]);

  if (!older) return <TheEnd {...way} isAll={times.length > 5} />;
  const year = next?.year;
  return (
    <div className="foot-rests" data-part="more" ref={foot}>
      <button type="button" className="foot-rests__press" onClick={goOn} aria-busy={isComing || undefined}>
        {next && <span className="foot-rests__on t-body-s">{isComing ? words.foot.coming : words.foot.goOn}</span>}
        {next && <span className="foot-rests__name t-display" data-becomes="name" data-goes={next.begins ? '' : undefined}>{nameOf(next.time)}</span>}
        {!next && <span className="t-heading-l">{words.list.more}</span>}
        <span className="foot-rests__rule" data-becomes="rule" data-goes={next?.begins ? '' : undefined}><Ornament name="rule-l" stretch /></span>
        <span className="foot-rests__count t-meta" data-becomes="count" data-goes={next?.begins ? '' : undefined}>
          {!next ? say(words.list.shown, { n: end, all: total }) : next.begins ? say(words.more.talks, { n: year.count }) : say(words.foot.inYear, { n: end - year.at, all: year.count, year: year.key })}
        </span>
      </button>
      {next && <YearsRow {...{ times, words }} link={goes} here={yearOf(way, end)} className="foot-rests__years" />}
      {comes && (
        <button type="button" className="foot-rests__self t-meta" aria-pressed={isOn} onClick={() => setOn(!isOn)}>
          {isOn ? <PenIcon name="pause" /> : <PlayIcon />}
          {isOn ? words.foot.bySelf : words.foot.notBySelf}
        </button>
      )}
    </div>
  );
}

/** Under a year's name that is on its way to its place they wait until it has gone by: from the line of years it has further to go. */
FootRests.brings = (articles, isLeap) => {
  const isOnItsWay = token('--motion') !== '0' && articles[0]?.closest('section').querySelector('[data-becomes]')?.getAnimations().length;
  rise(articles, isOnItsWay ? ms(isLeap ? '--dur-slow' : '--dur-draw') : undefined);
};

const placeOf = (part) => ({ part, was: part.getBoundingClientRect() });
const partsOf = (el) => Object.fromEntries([...el.querySelectorAll('[data-becomes]')].map((part) => [part.dataset.becomes, placeOf(part)]));
