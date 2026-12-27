import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useBarContext, useTalksContext } from '#components/talks/TalksContext.js';
import { useDismiss } from '#lib/hooks.js';
import { say, timeInWords } from '#lib/talks/tell.js';
import { useReading } from '#sections/Talks/bar/useReading.js';
import { MoreFoot } from './MoreFoot.jsx';
import { NewerTalks } from './NewerTalks.jsx';
import { piecesOf } from './piecesOf.js';
import { TimeHead } from './TimeHead.jsx';
import { YearsPanel } from './YearsPanel.jsx';
import './more-years.css';

/**
 * The list as a book with a chapter for each year. A year's name stands over its talks, and the year
 * one is in stays in sight: in the bar under the header, at the end of the line that is there already;
 * where there is no such bar (a laptop's margin says what is on show), the name itself stays at the top
 * of the list. A press on it opens the years, and the months of this one, and one more goes there.
 * What it is given: README.md. Foot: what stands under the list, given the same
 */
export function MoreYears({ draw, Foot = MoreFoot, ...way }) {
  const { words, talks, times, began, link, rested, isAway } = way;
  const { bar } = useTalksContext();
  const { Bar } = useBarContext();
  // How they open from the bar is the bar's own, if it says so; or the bar has them by itself
  const Here = Bar.Years ?? Years;
  const list = useRef(null);
  const looked = useReading(list, talks.length);
  const read = talks[Math.max(looked, 0)]?.published.slice(0, 7);
  const years = { words, times, link, read };
  let at = way.first;

  // TODO(code, low): `data-stays` is 'names' only where the bar neither is given (`bar`) nor opens the years itself (Bar.opensYears); the site's own bar (BarPebble) does, so it is
  // always 'bar' on the site. Look which of the studied bars still comes to 'names' (none of them in studies/ says opensYears); if none does, take the value out here, with its rules in
  // more-years.css (from line 127). A guess for the last: not tried in a browser.
  return (
    <div className="more-years" ref={list} data-list="" data-stays={bar || Bar.opensYears ? 'bar' : 'names'} data-away={isAway || undefined}>
      <NewerTalks {...way} />
      {piecesOf(talks, began, times.length > 0).map(({ key, time, talks: own }) => {
        const chapter = time && times.length > 0 ? chapterOf(own, time.length, times, words) : null;
        return (
          <section className="more-years__year" key={key} aria-label={chapter ? timeInWords(chapter.time) : undefined}>
            {chapter && (
              <TimeHead
                as="h2"
                name={timeInWords(chapter.time)}
                className="more-years__name"
                data-part="more"
                data-head={chapter.time}
                opens={(name) => (
                  <Years {...years} read={own.some(({ published }) => published.startsWith(read)) ? read : own[0].published.slice(0, 7)}>{name}</Years>
                )}
              >
                {chapter.count && <span className="visually-hidden">{chapter.count}</span>}
              </TimeHead>
            )}
            {draw(own)}
            {Foot.Marks && <Foot.Marks {...{ talks: own, times, rested }} at={(at += own.length) - own.length} />}
          </section>
        );
      })}
      <Foot {...way} />
      {bar && times.length > 0 && read && createPortal(
        <Here {...years} className="more-years__here t-statement-s" said={say(words.more.from, { time: timeInWords(read) })}>{read.slice(0, 4)}</Here>,
        bar,
      )}
    </div>
  );
}
MoreYears.jumps = true;

/**
 * What a chapter is headed by: the time its first talk is in (the time asked for may have no talks, a month
 * especially), and how many talks it holds. Where the list landed in a month, the chapter goes on to the
 * year's end and holds more than that month: it says no count, for none would be true.
 * length: 4 for a year, 7 for a month
 */
function chapterOf(own, length, times, words) {
  const time = own[0].published.slice(0, length);
  if (length > 4) return { time, count: null };
  const { count } = times.find(({ key }) => key === time);
  return { time, count: count === 1 ? words.list.one : say(words.more.talks, { n: count }) };
}

/* TODO(code, mid): a button that opens something under it, gives the keyboard back as it closes, and closes by Escape or a press elsewhere is written here and in
   ../find/QuietWays.jsx with the same six lines. One useOpens() in lib/hooks.js → { whole, button, isOpen, turn, close }, on useLeave (TODO there), for both. */
/** A year's name as a button, and what it opens under it: every year. said: what is read aloud before it */
function Years({ words, times, link, read, className, said, children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const whole = useRef(null);
  const button = useRef(null);
  const close = useCallback(() => {
    if (whole.current?.contains(document.activeElement)) button.current.focus({ preventScroll: true });
    setOpen(false);
  }, []);
  useDismiss(whole, open, close);
  // Opened low on the screen, it comes wholly into sight
  useEffect(() => {
    if (open) whole.current.querySelector('.years-panel').scrollIntoView({ block: 'nearest' });
  }, [open]);
  return (
    <span className="more-years__open" ref={whole} onBlur={(e) => e.relatedTarget && !whole.current.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className={className} ref={button} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {said && <span className="visually-hidden">{said}. </span>}
        {children}
        <span data-becomes="sign"><PenIcon name="down" /></span>
        <span className="visually-hidden">. {words.more.years}</span>
      </button>
      <YearsPanel id={id} open={open} {...{ words, times, link, read }} onGone={() => setOpen(false)} />
    </span>
  );
}
