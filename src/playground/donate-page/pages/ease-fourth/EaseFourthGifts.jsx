import { useLayoutEffect, useRef } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { useOneOf } from './useOneOf.js';
import './ease-fourth-gifts.css';

/**
 * The four gifts, one at a time: the word of the tradition, large, its name and what it means. All four words stand small at the foot; the one that is asked
 * for rises out of its place there and is the large one, and leaves only its trace.
 * items: [{ title, hindi, text }];  label: what they are, read aloud;  hint: words.hero.hint, for a finger
 */
export function EaseFourthGifts({ items, label, hint }) {
  const one = useOneOf(items.length);
  const root = useRef(null);
  const was = useRef(0);

  useLayoutEffect(() => {
    if (was.current === one.at) return;
    was.current = one.at;
    if (prefersReducedMotion()) return;
    const [large, small] = ['.ease-fourth-gift__hindi', '.ease-fourth-gifts__word'].map((word) => root.current.querySelectorAll(word)[one.at]);
    const [to, from] = [large.getBoundingClientRect(), small.getBoundingClientRect()];
    // (what stood there has gone before it is on its way: --dur-go)
    large.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.height / to.height})` }, { transform: 'none' }], {
      duration: ms('--dur-bloom'),
      delay: ms('--dur-go'),
      easing: token('--ease-fourth'),
      fill: 'backwards',
    });
  }, [one.at]);

  return (
    <div className="ease-fourth-gifts" ref={root}>
      <div className="ease-fourth-gifts__one" {...one.swipes}>
        {items.map(({ title, hindi, text }, i) => (
          <div key={title} className="ease-fourth-gift" {...one.panel(i)}>
            <h3>
              <span className="ease-fourth-gift__hindi t-display" lang="hi">{hindi}</span>{' '}
              <span className="ease-fourth-gift__name t-heading-l">{title}</span>
            </h3>
            <p className="ease-fourth-gift__text t-body">{text}</p>
          </div>
        ))}
      </div>
      <div className="ease-fourth-gifts__foot">
        <div className="ease-fourth-gifts__words" {...one.list} aria-label={label}>
          {items.map(({ title, hindi }, i) => (
            <button key={title} className="ease-fourth-gifts__press" {...one.tab(i)} aria-label={title}>
              <span className="ease-fourth-gifts__word t-heading" lang="hi">{hindi}</span>
              <BrushLine />
            </button>
          ))}
        </div>
        {/* (the arrow keys go through the words themselves) */}
        <StepButton dir={1} className="ease-fourth-gifts__on" label={hint} tabIndex={-1} aria-hidden="true" onClick={() => one.go(1)} />
        <SwipeButton className="ease-fourth-gifts__swipe" label={hint} onClick={() => one.go(1)} />
      </div>
    </div>
  );
}
