import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useBarContext, useTalksContext } from '#components/talks/TalksContext.js';
import { useDismiss } from '#lib/hooks.js';
import { say, timeInWords } from '#lib/talks/tell.js';
import { useReading } from '#sections/Talks/bar/useReading.js';
import { MoreFoot } from './MoreFoot.jsx';
import { NewerTalks } from './NewerTalks.jsx';
import { piecesOf } from './piecesOf.js';
import { YearsPanel } from './YearsPanel.jsx';
import './more-years.css';

/**
 * The list as a book with a chapter for each year. A year's name stands over its talks, and the year
 * one is in stays in sight: in the bar under the header, at the end of the line that is there already;
 * where there is no such bar (a laptop's margin says what is on show), the name itself stays at the top
 * of the list. A press on it opens the years, and the months of this one, and one more goes there.
 * What it is given: README.md. Foot: what stands under the list, given the same. The parts of a chapter's head say what they
 * are (data-becomes), for a foot whose own become them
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

  return (
    <div className="more-years" ref={list} data-list="" data-stays={bar || Bar.opensYears ? 'bar' : 'names'} data-away={isAway || undefined}>
      <NewerTalks {...way} />
      {piecesOf(talks, began, times.length > 0).map(({ key, time, talks: own }) => {
        const chapter = time && times.length > 0 ? chapterOf(own, time.length, times, words) : null;
        return (
          <section className="more-years__year" key={key} aria-label={chapter ? timeInWords(chapter.time) : undefined}>
            {chapter && (
              <h2 className="more-years__name" data-part="more" data-head={chapter.time}>
                <Years {...years} read={own.some(({ published }) => published.startsWith(read)) ? read : own[0].published.slice(0, 7)} className="t-title" goes={own[0] === talks[0]}>
                  <span data-becomes="name">{timeInWords(chapter.time)}</span>
                </Years>
                <span className="more-years__rule" data-becomes="rule">
                  <Ornament name="rule-l" stretch />
                </span>
                {chapter.count && <span className="more-years__count t-meta" data-becomes="count">{chapter.count}</span>}
              </h2>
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

/** A year's name as a button, and what it opens under it: every year. said: what is read aloud before it;  goes: it goes up
    into the bar as one goes past it (../find/README.md, "From the head into the bar") */
function Years({ words, times, link, read, className, said, goes, children }) {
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
      <button type="button" className={className} ref={button} aria-expanded={open} aria-controls={id} data-up={goes ? 'years' : undefined} onClick={() => setOpen(!open)}>
        {said && <span className="visually-hidden">{said}. </span>}
        {children}
        <span data-becomes="sign"><PenIcon name="down" /></span>
        <span className="visually-hidden">. {words.more.years}</span>
      </button>
      <YearsPanel id={id} open={open} {...{ words, times, link, read }} onGone={() => setOpen(false)} />
    </span>
  );
}
