import { useMemo, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { say, timeInWords } from '#lib/talks/tell.js';
import { nameOf, nextOf, yearOf } from '#sections/parts/list/more/rests/steps.js';
import { TheEnd } from '#sections/parts/list/more/rests/TheEnd.jsx';
import { YearsRow } from '#sections/parts/list/more/rests/YearsRow.jsx';
import { DownArrow } from './DownArrow.jsx';
import { alongOf, monthsOf, streamOf } from './stream.js';
import { useWhenSeen } from './useWhenSeen.js';
import './foot-stream.css';

/**
 * The talks as a stream through the years, broad where there are many. What is on show is painted in clay, and a flame
 * stands where one has come to: both go on as more has come. A press on the stream goes to the month that lies there, which
 * is told before one lets go; a year's name under it goes to the year. Over it the button that simply goes on.
 * By the keyboard it is a slider: the arrows go by months, Page Up and Down by years, Enter goes there.
 * What it is given: src/sections/parts/list/more/README.md, useListHere.js
 */
export function FootStream({ isComing, ...way }) {
  const { words, times, link, goTo, older, first, end, total } = way;
  const place = useRef(null);
  const seen = useWhenSeen(place, end);
  const next = nextOf(way, end);
  const count = next && !next.begins ? say(words.foot.inYear, { n: end - next.year.at, all: next.year.count, year: next.year.key }) : say(words.list.shown, { n: end, all: total });
  return (
    <div className="foot-stream" data-part="more" ref={place}>
      {older ? (
        <div className="foot-stream__on">
          <Button variant="tint" iconAfter={<DownArrow />} aria-busy={isComing || undefined} onClick={() => older()}>
            {isComing ? words.foot.coming : next ? say(words.foot.goOnTo, { time: nameOf(next.time) }) : words.list.more}
          </Button>
          <span className="foot-stream__count t-meta">{count}</span>
        </div>
      ) : (
        <TheEnd {...way} isAll={!way.narrowed}>{null}</TheEnd>
      )}
      {times.length > 0 && (
        <>
          <Stream {...{ words, times, goTo }} from={alongOf(times, total, first)} to={alongOf(times, total, seen)} here={end - 1} />
          <YearsRow wide {...{ times, link, words }} here={yearOf(way, end)} />
        </>
      )}
    </div>
  );
}

/* TODO(code, low): the slider over the months (the nearest under the pointer, `yearOn`, the keys, its aria words) is that of studies/talks/MonthMala.jsx, line by line.
   A useMonthSlider({ months, times, at, move, go }) in playground/tools/shared for both, if both are kept. */
function Stream({ words, times, goTo, from, to, here }) {
  const { viewBox, bed, deep } = useMemo(() => streamOf(times), [times]);
  const months = useMemo(() => monthsOf(times), [times]);
  const rests = months.findLastIndex(({ at }) => at <= here);
  const [looked, look] = useState(null);
  const month = months[looked ?? rests];
  const told = (m) => `${timeInWords(m.key)} · ${m.count === 1 ? words.list.one : say(words.more.items, { n: m.count })}`;
  const under = (e) => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    look(months.reduce((best, m, i) => (Math.abs(m.along - x) < Math.abs(months[best].along - x) ? i : best), 0));
  };
  const go = () => {
    if (looked === null) return;
    look(null);
    goTo(month.key);
  };
  const yearOn = (by) => {
    const year = times.findIndex(({ key }) => key === month.key.slice(0, 4)) + by;
    return months.findIndex(({ key }) => key === times[Math.min(Math.max(year, 0), times.length - 1)].months[0].key);
  };
  const press = (e) => {
    if (e.key === 'Enter') go();
    const now = looked ?? rests;
    const goes = { ArrowRight: () => now + 1, ArrowDown: () => now + 1, ArrowLeft: () => now - 1, ArrowUp: () => now - 1, PageDown: () => yearOn(1), PageUp: () => yearOn(-1), Home: () => 0, End: () => months.length - 1 }[e.key];
    if (!goes) return;
    e.preventDefault();
    look(Math.min(Math.max(goes(), 0), months.length - 1));
  };
  const water = (
    <svg viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true">
      <path d={bed} />
      <path d={deep} className="stream__deep" />
    </svg>
  );
  return (
    <div
      className="stream"
      style={{ '--from': from, '--to': to, '--looked': month.along }}
      data-looks={looked !== null || undefined}
      role="slider"
      tabIndex={0}
      aria-label={words.foot.river}
      aria-valuemin={1}
      aria-valuemax={months.length}
      aria-valuenow={(looked ?? rests) + 1}
      aria-valuetext={told(month)}
      onKeyDown={press}
      onBlur={() => look(null)}
      onPointerDown={(e) => {
        if (!e.button) under(e);
      }}
      onPointerMove={under}
      onPointerUp={go}
      onPointerLeave={() => look(null)}
      onPointerCancel={() => look(null)}
    >
      <span className="stream__light" />
      <span className="stream__water">{water}</span>
      <span className="stream__water stream__water--seen"><span>{water}</span></span>
      <span className="stream__here"><Ornament name="flame" /></span>
      <span className="stream__told"><span className="t-body-s">{told(month)}</span></span>
    </div>
  );
}
