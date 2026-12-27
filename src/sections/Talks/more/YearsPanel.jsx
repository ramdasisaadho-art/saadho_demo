import { say, timeInWords } from '#lib/talks/tell.js';
import { cx } from '#lib/cx.js';
import { useEvenRows } from './useEvenRows.js';
import './years-panel.css';

/* TODO(component, low): a year's months as links, each short for the eye and whole for a screen reader, are made here, in rests/MonthsRow.jsx and in ../bar/PebbleYears.jsx.
   Make MonthLink.jsx of the link's inside (the short name, hidden from a screen reader, and the whole one) and use it in the three; their rows and looks stay their own. */
/**
 * Every year of the list, each its name and how many talks it has, and the months of the one being
 * read. Each is a link to there.
 * read: the month being read, "2021-03";  onGone: called as one is pressed
 * bare: no leaf of its own: it lies on what opened it
 * open: given, it is a leaf that is always there and folds open and shut under what opened it; left out, it is
 * simply there (bare, or in a paper of its own)
 * The rest: README.md
 */
export function YearsPanel({ id, open, words, times, link, read, onGone, bare = false }) {
  const here = times.find(({ key }) => key === read?.slice(0, 4)) ?? times[0];
  const yearsRef = useEvenRows(times.length);
  const monthsRef = useEvenRows(here.months.length);
  const to = (time) => {
    const { onClick, ...rest } = link(time);
    return {
      ...rest,
      onClick: (e) => {
        onClick(e);
        if (e.defaultPrevented) onGone();
      },
    };
  };
  return (
    <div className={cx('years-panel', bare && 'years-panel--bare', open !== undefined && 'years-panel--folds')} id={id} data-open={open ? '' : undefined} inert={open === false}>
      <ul className="years-panel__years" ref={yearsRef} aria-label={words.more.years}>
        {times.map(({ key, count, at }) => (
          <li key={key}>
            <a className="years-panel__year" {...to(key)} aria-current={key === here.key ? 'true' : undefined}>
              <span className="t-heading">{key}</span>
              <span className="years-panel__count t-meta">{at ? say(words.more.talks, { n: count }) : words.more.newest}</span>
            </a>
          </li>
        ))}
      </ul>
      {here.months.length > 1 && (
        <>
        <p className="years-panel__of t-meta" id={`${id}-of`}>{say(words.more.yearMonths, { year: here.key })}</p>
        <ul className="years-panel__months" ref={monthsRef} aria-labelledby={`${id}-of`}>
          {here.months.map(({ key }) => (
            <li key={key}>
              <a className="years-panel__month t-body-s" {...to(key)} aria-current={key === read ? 'true' : undefined}>
                <span aria-hidden="true">{timeInWords(key, { short: true })}</span>
                <span className="visually-hidden">{timeInWords(key)}</span>
              </a>
            </li>
          ))}
        </ul>
        </>
      )}
    </div>
  );
}
