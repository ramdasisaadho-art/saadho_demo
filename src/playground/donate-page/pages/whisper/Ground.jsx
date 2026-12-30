import { useCallback, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useReadTo } from '#lib/hooks.js';
import { Crossing } from '../across/Crossing.jsx';
import { CrossingAnew } from '../across/CrossingAnew.jsx';
import './ground.css';

/** How far up the screen a name has come before it goes over: it is to be seen going, not found gone. */
const GOES_AT = 0.76;

/**
 * A part whose name crosses over into its photograph: once, slowly, as one reaches it; then it rests there.
 * crossing: Crossing's own, { word, photo, crop, … };  side: the photograph's, 'right' or 'left'
 * anew: the word, or the photograph, may change (CrossingAnew), and it goes over as the part itself is reached;  id: the part's; its name is `${id}-title`;  as: what the name is, 'h2'
 */
export function Ground({ id, side, crossing, anew = false, as = 'h2', tag: Tag = 'section', className, children, ...rest }) {
  const name = useRef([]);
  const isHere = useReadTo(name, GOES_AT);
  const watched = useCallback((el) => {
    if (el) name.current = [el];
  }, []);
  const Goes = anew ? CrossingAnew : Crossing;
  return (
    <Tag className={cx('across-ground whisper-ground', className)} data-side={side} data-here={isHere} ref={anew ? watched : undefined} aria-labelledby={Tag === 'section' ? `${id}-title` : undefined} {...rest}>
      <Goes side={side} as={as} wordId={anew ? undefined : `${id}-title`} wordRef={anew ? undefined : watched} {...crossing} />
      {children}
    </Tag>
  );
}

/** A line that may break in one place on a phone, and is one line on a laptop. after: how many words stand before each break */
export function Broken({ text, after }) {
  const all = text.split(' ');
  return [0, ...after].map((from, i) => (
    <span className="whisper-line" key={from}>{all.slice(from, after[i]).join(' ')} </span>
  ));
}
