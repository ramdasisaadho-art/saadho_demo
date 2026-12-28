import { arrives } from '#components/arrive/arrives.js';
import { cx } from '#lib/cx.js';
import './next-rows.css';

/** What comes after a page's own words: a small name, and under it others like it in one column, as rows that open where they stand (OpeningRow.jsx).
    name: over them;  children: the rows;  foot: a quiet link under them (.next-rows__onward), or nothing */
export function NextRows({ name, foot, className, children }) {
  return (
    <section className={cx('next-rows', className)} aria-labelledby="next">
      <h2 className="next-rows__name t-label" id="next" ref={arrives} data-yields>{name}</h2>
      <div>{children}</div>
      <div ref={arrives}>{foot}</div>
    </section>
  );
}
