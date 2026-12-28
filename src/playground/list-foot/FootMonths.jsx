import { useLayoutEffect, useRef } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { ms, token } from '#lib/motion.js';
import { say } from '#lib/talks/tell.js';
import { cx } from '#lib/cx.js';
import { monthsTo, nameOf, nextOf, yearOf } from '#sections/parts/list/more/rests/steps.js';
import { TheEnd } from '#sections/parts/list/more/rests/TheEnd.jsx';
import { YearsRow } from '#sections/parts/list/more/rests/YearsRow.jsx';
import { DownArrow } from './DownArrow.jsx';
import { useWhenSeen } from './useWhenSeen.js';
import './foot-months.css';

/** How many leaves are seen after the one that is next. */
const AFTER = 3;

/**
 * Pages, but of time: the next month large, those after it smaller, and far off the years. A press on the large one adds
 * that month (and the next, where it is a small one), and the line turns: what came after it is large now. Another name, and
 * the list begins there.
 * What it is given: src/sections/parts/list/more/README.md, useListHere.js
 */
export function FootMonths({ isComing, ...way }) {
  const { words, times, link, older, end, total } = way;
  const row = useRef(null);
  const seen = useWhenSeen(row, end);
  useTurn(row, seen);
  if (!older || !times.length) {
    return (
      <div ref={row}>
        {older ? (
          <div className="foot-months">
            <Next name={words.list.more} says={say(words.list.shown, { n: end, all: total })} isComing={isComing} onClick={() => older()} small />
          </div>
        ) : <TheEnd {...way} isAll={!way.narrowed} />}
      </div>
    );
  }
  const shown = Math.min(seen, end);
  const { time, year } = nextOf(way, shown);
  const { to, last } = monthsTo(way, shown);
  const n = to - shown;
  const talks = n === 1 ? words.list.one : say(words.more.items, { n });
  const isMore = last.key !== nextOf(way, shown).month.key;
  const after = times.flatMap(({ months }) => months).filter(({ at }) => at >= to).slice(0, AFTER);
  return (
    <div className="foot-months" data-part="more" ref={row}>
      <ol className="foot-months__leaves">
        <li key={time} data-leaf={time} className="foot-months__first">
          <Next
            name={nameOf(time)}
            says={isMore ? say(words.foot.upTo, { time: nameOf(last.key), n }) : talks}
            isComing={isComing && words.foot.coming}
            onClick={() => older({ to: monthsTo(way, end).to })}
          />
        </li>
        {after.map(({ key }) => (
          <li key={key} data-leaf={key}>
            <a className="foot-months__leaf t-heading" {...link(key)}>
              {nameOf(key)}
              {key.slice(0, 4) !== year.key && key.endsWith(times.find((y) => y.key === key.slice(0, 4)).months[0].key.slice(4)) && <span className="t-meta"> {key.slice(0, 4)}</span>}
            </a>
          </li>
        ))}
      </ol>
      <YearsRow {...{ times, link, words }} here={yearOf(way, shown)} className="foot-months__years" />
    </div>
  );
}

const Next = ({ name, says, isComing, small, onClick }) => (
  <button type="button" className={cx('foot-months__next', small && 'foot-months__next--small')} onClick={onClick} aria-busy={Boolean(isComing) || undefined}>
    <span className={cx('foot-months__name', small ? 't-heading-l' : 't-display')}>{name}<BrushLine /></span>
    <DownArrow />
    <span className="foot-months__says t-meta">{isComing || says}</span>
  </button>
);

/** The line turns: every leaf goes from where it was, and as large as it was, to its place; one that is new comes by light. */
function useTurn(row, now) {
  const was = useRef(new Map());
  useLayoutEffect(() => {
    const isStill = token('--motion') === '0';
    const places = new Map();
    for (const leaf of row.current?.querySelectorAll('[data-leaf]') ?? []) {
      const name = leaf.querySelector('.foot-months__name') ?? leaf.firstElementChild;
      const { offsetLeft: x, offsetHeight: h } = name;
      const place = { x: leaf.offsetLeft + (name === leaf.firstElementChild ? 0 : x), h };
      places.set(leaf.dataset.leaf, place);
      const old = was.current.get(leaf.dataset.leaf);
      if (!was.current.size || (old && old.x === place.x)) continue;
      const timing = { duration: ms('--dur-bloom'), easing: token('--ease-unfold'), fill: 'backwards' };
      if (!old || isStill) leaf.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], timing);
      else leaf.animate([{ transformOrigin: '0 50%', transform: `translateX(${old.x - place.x}px) scale(${old.h / place.h})` }, { transformOrigin: '0 50%', transform: 'none' }], timing);
    }
    was.current = places;
  }, [row, now]);
}
