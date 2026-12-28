import { useLayoutEffect, useRef } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { TimeHead } from '../TimeHead.jsx';
import { placeOf } from './placeOf.js';
import { nameOf } from './steps.js';
import './rest-marks.css';

/**
 * Where a threshold was opened, by a press or by itself, its name stays, small: over the first of its films, in the room
 * there is between two rows, so nothing moves for it. Where a year begins its own head says it.
 * talks: a chapter's, as they are drawn;  at: how many of the list stand before them;  rested, times: src/sections/parts/list/more/README.md
 */
export function RestMarks({ items, at, rested, times }) {
  const all = useRef(null);
  const here = times.length ? rested.filter((one) => one > at && one < at + items.length) : [];
  const shown = here.join();
  useLayoutEffect(() => {
    if (!shown) return undefined;
    const chapter = all.current.parentElement;
    const put = () => {
      const articles = chapter.querySelectorAll('article');
      for (const mark of all.current.children) {
        const own = placeOf(articles[mark.dataset.at]);
        // Over a whole row it begins at the list's edge, also where the row stands in the middle
        const isFirst = own.previousElementSibling?.offsetTop !== own.offsetTop;
        const { offsetLeft } = isFirst ? own.parentElement : own;
        Object.assign(mark.style, { top: `${own.offsetTop}px`, left: `${offsetLeft}px` });
      }
    };
    put();
    const watch = new ResizeObserver(put);
    watch.observe(chapter);
    return () => watch.disconnect();
  }, [shown, at]);
  return (
    <div ref={all} aria-hidden="true">
      {here.map((one) => (
        <TimeHead key={one} ref={arrives} name={nameOf(items[one - at].published.slice(0, 7))} className="rest-mark" data-at={one - at} />
      ))}
    </div>
  );
}
