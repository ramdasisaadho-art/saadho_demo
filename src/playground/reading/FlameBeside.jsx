import { useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { useBeside } from '#studies/talk/useBeside.js';
import './flame-beside.css';

/** The flame at the sentence being said, in the margin of Sentences (which it stands in): it goes along with it, and burns
    low while nobody speaks. now: the sentence's number. children: more that goes along, as high as the sentence is (--tall) */
export function FlameBeside({ now, children }) {
  const mark = useRef(null);
  useBeside(mark, now);
  return (
    <span className="flame-beside" ref={mark} aria-hidden="true">
      {children}
      <Ornament name="flame" className="flame-beside__flame" />
    </span>
  );
}
