import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { useStroke } from '#sections/parts/list/find/useStroke.js';
import { Chooser } from './Chooser.jsx';
import { useGlideAside } from './useGlideAside.js';
import './thread.css';

/** The room before a topic (thread.css) that isn't seen where the row begins with it, in px: a bead keeps some of it. */
const ROOM = { word: 22, bead: 8 };
const STANDS = { isNow: true };

/**
 * Walking along: the row stays one row, and becomes a long one: every subject on one thread, place after place, which
 * is drawn aside. Under it the five places say where one is, and lead there.
 */
export function Thread({ data, rest, open, show, chosen, choose, ...given }) {
  const line = useRef(null);
  const marks = useRef(null);
  const isOpen = open !== null;
  const thread = data.places.flatMap((place) => place.topics.flatMap((topic) => [topic, ...topic.tags])).filter((one, i, all) => all.findIndex(({ key }) => key === one.key) === i);
  const glide = useGlideAside(line);
  const beginning = useCallback((key) => line.current.querySelector(`[data-key="${data.places.find((place) => place.key === key).topics[0].key}"]`).offsetLeft + ROOM[given.beads ? 'bead' : 'word'], [data, given.beads]);
  const here = useHere(line, isOpen, data.places, beginning);
  useStroke(marks, here ?? 'none', STANDS);
  // On a phone the places are drawn aside too: the one that is walked through stays in sight
  useEffect(() => {
    const row = marks.current;
    const mark = here && row.querySelector(`[data-key="${here}"]`);
    if (mark && row.scrollWidth > row.clientWidth) row.scrollTo({ left: mark.offsetLeft - (row.clientWidth - mark.offsetWidth) / 2, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [here]);

  return (
    <Chooser
      {...given}
      open={open}
      view={isOpen ? 'thread' : null}
      rowRef={line}
      row={isOpen ? thread : rest.row}
      pen={isOpen ? chosen : rest.pen}
      toggle={() => show(isOpen ? null : Thread.steps.opened(data, chosen))}
      close={() => show(null)}
      press={choose}
      className="thread"
    >
      {() => (
        <>
          <BeginsAt {...{ line, open, beginning, glide }} />
          <ul className="thread__places no-bar" data-away={!isOpen || undefined} inert={!isOpen} ref={marks}>
            {data.places.map(({ key, name }) => (
              <li key={key} data-key={key} className={cx('word', key === here && 'is-on')}>
                <button type="button" className="word__press t-body-s" aria-current={key === here ? 'true' : undefined} onClick={() => (key === open ? glide(beginning(key)) : show(key))}>
                  <span className="word__name">{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Chooser>
  );
}
Thread.steps = { opened: (data, chosen) => (chosen && data.placeOf(chosen)) || 'Mind and heart', further: () => 'The inner path', most: () => 'Everyday life' };

/** Opened, the row begins at its place at once, before its words set out for it (a child's effects come first); another
    place is walked to. */
function BeginsAt({ line, open, beginning, glide }) {
  const was = useRef(null);
  // Its words are of another length once their letters have come
  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen) return undefined;
    const row = line.current;
    const watch = new ResizeObserver(() => (row.scrollLeft = beginning(was.current)));
    row.querySelectorAll('.word').forEach((word) => watch.observe(word));
    return () => watch.disconnect();
  }, [line, isOpen, beginning]);
  useLayoutEffect(() => {
    const from = was.current;
    was.current = open;
    if (from === open) return;
    if (open === null) line.current.scrollLeft = 0;
    else if (from === null) line.current.scrollLeft = beginning(open);
    else glide(beginning(open));
  });
  return null;
}

/** The place the row stands at just now. */
function useHere(line, isOpen, places, beginning) {
  const [here, setHere] = useState(null);
  useEffect(() => {
    if (!isOpen) return undefined;
    const row = line.current;
    const tell = () => setHere(places.findLast(({ key }) => beginning(key) <= row.scrollLeft + row.clientWidth * 0.3)?.key);
    tell();
    row.addEventListener('scroll', tell, { passive: true });
    return () => row.removeEventListener('scroll', tell);
  }, [line, isOpen, places, beginning]);
  return here;
}
