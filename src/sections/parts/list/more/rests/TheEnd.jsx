import { useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { say, timeInWords } from '#lib/talks/tell.js';
import { yearOf } from './steps.js';
import { useComesUp } from './useComesUp.js';
import { YearsRow } from './YearsRow.jsx';
import './the-end.css';

/**
 * The list's end, said as an end: the brush signs it off, and one reads where it all began. Of a short list it says how
 * many there are, and no more. Under it the years, for whoever goes on from there.
 * isAll: it is the list of all the talks
 * children: a design's own, in their place
 * What it is given: src/sections/parts/list/more/README.md
 */
export function TheEnd({ isAll, children, ...way }) {
  const { words, items, total, times, link, end } = way;
  const own = useRef(null);
  useComesUp(own);
  const first = timeInWords(items.at(-1).published.slice(0, 7));
  return (
    <div className="the-end arrive" data-part="more" ref={own}>
      <Ornament name="rule-m" />
      <p className="the-end__says t-statement-m">{isAll ? say(words.foot.began, { time: first }) : say(words.foot.allOf, { n: total })}</p>
      {children === undefined && times.length > 0 && <YearsRow {...{ times, link, words }} here={yearOf(way, end)} className="the-end__years" />}
    </div>
  );
}
