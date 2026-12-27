import { useLayoutEffect, useRef } from 'react';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import { leadOf } from '#sections/Talks/found/FoundLine.jsx';
import './one-line.css';

/** Where in the line the word stands, from its beginning, if there is as much before it. */
const WORD_AT = 0.42;

/** The words that were found in one line, the word near its middle; where they go on they fade, at either end. */
export function OneLine({ tells, id, className }) {
  const { words } = useTalksContext();
  const { text, marks } = tells;
  const place = useRef(null);
  useLayoutEffect(() => {
    const el = place.current;
    const line = el.firstElementChild;
    const look = () => {
      const mark = line.querySelector('.marked');
      const over = Math.max(0, line.scrollWidth - el.clientWidth);
      const by = mark ? Math.min(over, Math.max(0, mark.offsetLeft + mark.offsetWidth / 2 - el.clientWidth * WORD_AT)) : 0;
      el.style.setProperty('--by', `${-by}px`);
      el.toggleAttribute('data-before', by > 1);
      el.toggleAttribute('data-after', over - by > 1);
    };
    look();
    const watch = new ResizeObserver(look);
    [el, line].forEach((one) => watch.observe(one));
    return () => watch.disconnect();
  }, [text]);
  return (
    <p className={cx('one-line t-body-s', className)} id={id}>
      {leadOf(tells, words) && <span className="one-line__lead">{leadOf(tells, words)}</span>}
      <span className="one-line__place" ref={place} lang={langOf(text)}>
        <span className="one-line__text">
          <Marked text={text} marks={marks} most={220} before={90} />
        </span>
      </span>
    </p>
  );
}
