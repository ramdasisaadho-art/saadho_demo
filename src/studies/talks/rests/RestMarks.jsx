import { useLayoutEffect, useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { nameOf } from './steps.js';
import './rest-marks.css';

/**
 * Where one pressed at a threshold to go on, the name that was pressed stays, small: over the first of its films, in the room
 * there is between two rows, so nothing moves for it. Where a year begins its own head says it.
 * talks: a chapter's, as they are drawn;  at: how many of the list stand before them;  rested, times: src/sections/Talks/more/README.md
 */
export function RestMarks({ talks, at, rested, times }) {
  const all = useRef(null);
  const here = times.length ? rested.filter((one) => one > at && one < at + talks.length) : [];
  const shown = here.join();
  useLayoutEffect(() => {
    if (!shown) return undefined;
    const chapter = all.current.parentElement;
    const put = () => {
      const articles = chapter.querySelectorAll('article');
      for (const mark of all.current.children) {
        const { offsetTop, offsetLeft } = articles[mark.dataset.at];
        Object.assign(mark.style, { top: `${offsetTop}px`, left: `${offsetLeft}px` });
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
        <p key={one} className="rest-mark" data-at={one - at}>
          <span className="rest-mark__name t-statement-s" data-becomes="name">{nameOf(talks[one - at].published.slice(0, 7))}</span>
          <span className="rest-mark__rule" data-becomes="rule"><Ornament name="rule-l" stretch /></span>
        </p>
      ))}
    </div>
  );
}
