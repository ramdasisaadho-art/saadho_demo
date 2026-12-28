import { useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { useInView } from '#lib/hooks.js';
import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import './one-line.css';

/** All in one line in the middle, the blessing, a short stroke and the name, with Save and Share close under it: what a book says on its last page. */
export function OneLine({ signed, isHere, ...given }) {
  const line = useRef(null);
  // (the stroke is to know it too)
  const isSeen = useInView(line, 1);
  const here = isHere ?? isSeen;
  return (
    <Ending {...given} isHere={here} className="one-line">
      <p ref={line} className="one-line__words">
        {signed?.blessing && <Says at={200} as="t-highlight-l" className="one-line__blessing">{signed.blessing}</Says>}{' '}
        {signed?.blessing && signed.name && <Ornament name="rule-s" drawn={here} className="one-line__stroke" />}
        {signed?.name && <Says at={1500} as="t-highlight-l" className="one-line__name">{signed.name}</Says>}
      </p>
    </Ending>
  );
}
