import { BrushLine } from '#components/icons/BrushLine.jsx';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import './years-row.css';

/**
 * The years in a line, as pages are: each goes to its first talk, and the one the list has come to has the brush's line.
 * here: that year, "2026";  wide: they share the whole width, each an even part;  times, link, words: src/sections/parts/list/more/README.md
 */
export const YearsRow = ({ times, link, words, here, wide = false, className }) => (
  <nav aria-label={words.more.years} className={className}>
    <ol className={cx('years-row t-statement-s', wide && 'years-row--wide')}>
      {times.map(({ key, count, at }) => (
        <li key={key}>
          <a className="years-row__year" {...link(key)} aria-current={key === here ? 'true' : undefined}>
            <span className="years-row__name">{key}<BrushLine /></span>
            <span className="visually-hidden">, {say(words.more.items, { n: count })}{!at && `, ${words.more.newest}`}</span>
          </a>
        </li>
      ))}
    </ol>
  </nav>
);
