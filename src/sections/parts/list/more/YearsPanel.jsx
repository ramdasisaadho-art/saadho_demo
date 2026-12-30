import { cx } from '#lib/cx.js';
import './years-panel.css';

/**
 * Every year of the list, by its name, one under another, scrolled where they are many. Each is a link to there.
 * read: the month being read, "2021-03";  onGone: called as one is pressed
 * bare: no leaf of its own: it lies on what opened it
 * open: given, it is a leaf that is always there and folds open and shut under what opened it; left out, it is
 * simply there (bare, or in a paper of its own)
 * The rest: README.md
 */
export function YearsPanel({ id, open, words, times, link, read, onGone, bare = false }) {
  const here = times.find(({ key }) => key === read?.slice(0, 4)) ?? times[0];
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
      <ul className="years-panel__years" aria-label={words.more.years}>
        {times.map(({ key, at }) => (
          <li key={key}>
            <a className="years-panel__year" {...to(key)} aria-current={key === here.key ? 'true' : undefined}>
              <span className="t-statement-s">{key}</span>
              {!at && <span className="visually-hidden">, {words.more.newest}</span>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
