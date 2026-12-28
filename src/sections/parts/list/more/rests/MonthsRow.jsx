import { BrushLine } from '#components/icons/BrushLine.jsx';
import { say } from '#lib/talks/tell.js';
import { MonthName } from '../MonthName.jsx';
import './months-row.css';

/**
 * The months of a year that are still to come, small under the years: each goes to its first talk. Only those that have talks.
 * year: one of `times`;  after: the month they come after, which the list goes on with;  times, link, words: src/sections/parts/list/more/README.md
 */
export function MonthsRow({ year, after, words, link, className }) {
  const months = year.months.filter(({ at }) => at > after.at);
  if (!months.length) return null;
  return (
    <nav aria-label={say(words.more.yearMonths, { year: year.key })} className={className}>
      <ol className="months-row t-meta">
        {months.map(({ key }) => (
          <li key={key}>
            <a className="months-row__month" {...link(key)}>
              <MonthName time={key} className="months-row__name"><BrushLine /></MonthName>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
