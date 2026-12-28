import { useEffect, useRef, useState } from 'react';
import { useArrival } from '#lib/hooks.js';

/**
 * What stands between two parts of the text, over the name of the second (between.css). Between: its design, given
 *   drawn    whether one has come to it: the brush paints it then
 *   nth      which one it is in the article, from 1
 *   isSmall  it is before a smaller part
 */
export function BetweenPlace({ Between, isSmall }) {
  const ref = useRef(null);
  const [nth, setNth] = useState(1);
  const { arrived, mark } = useArrival(ref, 0);
  useEffect(() => {
    // Only those that are seen count: none is drawn after what is a pause already (between.css)
    const all = [...ref.current.closest('.article-text').querySelectorAll('.article-between')].filter((one) => one.closest(':not(.article-text__apart, figure, blockquote, hr, h2) + :is(h2, h3)'));
    setNth(all.indexOf(ref.current.closest('.article-between')) + 1);
  }, []);
  return (
    <span ref={ref} className="article-between__mark" data-arrived={mark}>
      <Between drawn={arrived} nth={nth} isSmall={isSmall} />
    </span>
  );
}
