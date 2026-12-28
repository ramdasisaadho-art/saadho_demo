import { useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { say } from '#lib/talks/tell.js';
import { nextOf, stepTo } from '#sections/parts/list/more/rests/steps.js';
import { TheEnd } from '#sections/parts/list/more/rests/TheEnd.jsx';
import { DownArrow } from './DownArrow.jsx';
import { useWhenSeen } from './useWhenSeen.js';
import './foot-vessels.css';

/**
 * A vessel for each year, and the one that is being filled is large: it is the button that goes on, and says how far one has come in
 * it. As more has come the gold rises in it; near, one sees how much a press would bring. Once it is full it is small again,
 * and the next year's is large. A press on another year begins there.
 * What it is given: src/sections/parts/list/more/README.md, useListHere.js
 */
export function FootVessels({ isComing, ...way }) {
  const { words, times, link, older, first, end, total } = way;
  const row = useRef(null);
  const seen = Math.min(useWhenSeen(row, end), end);
  const now = nextOf(way, seen)?.year;
  if (!times.length && older) {
    return (
      <div className="foot-vessels foot-vessels--none" ref={row}>
        <Button variant="tint" iconAfter={<DownArrow />} onClick={() => older()}>{words.list.more}</Button>
        <span className="foot-vessels__count t-meta">{say(words.list.shown, { n: end, all: total })}</span>
      </div>
    );
  }
  const share = (year, to) => Math.min(Math.max((to - year.at) / year.count, 0), 1);
  return (
    <div data-part="more" ref={row}>
      {!older && <TheEnd {...way} isAll={!way.narrowed}>{null}</TheEnd>}
      {times.length > 0 && (
        <ol className="foot-vessels" aria-label={words.more.years} data-full={!older || undefined}>
          {times.map((year) => {
            const isNow = year === now;
            const n = Math.max(seen - year.at, 0);
            return (
              <li key={year.key} className="vessel" data-now={isNow || undefined} style={{ '--from': share(year, first), '--to': share(year, seen), '--next': share(year, stepTo(way, seen, way.step)) }}>
                <span className="vessel__gold" aria-hidden="true" />
                {isNow ? (
                  <button type="button" className="vessel__on arrive" onClick={() => older()} aria-busy={isComing || undefined}>
                    <span className="t-heading">{year.key}</span>
                    <span className="vessel__go t-label">{isComing ? words.foot.coming : words.foot.goOn} <DownArrow /></span>
                    <span className="vessel__count t-meta">{n ? say(words.list.shown, { n, all: year.count }) : say(words.more.items, { n: year.count })}</span>
                  </button>
                ) : (
                  <a className="vessel__year t-statement-s arrive" {...link(year.key)}>
                    {year.key}
                    {seen >= year.at + year.count && first <= year.at && <span className="visually-hidden">, {words.foot.seen}</span>}
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
