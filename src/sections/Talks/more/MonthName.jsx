import { timeInWords } from '#lib/talks/tell.js';

/** A month among others of its year: "Mar" for the eye, and "March 2021" for a screen reader. time: "2021-03";  children: what is drawn with it */
export const MonthName = ({ time, className, children }) => (
  <>
    <span className={className} aria-hidden="true">
      {timeInWords(time, { short: true })}
      {children}
    </span>
    <span className="visually-hidden">{timeInWords(time)}</span>
  </>
);
