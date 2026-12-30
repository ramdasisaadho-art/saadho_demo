import { useCallback, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useHydrated, useInView, useReducedMotion } from '#lib/hooks.js';
import { Quote } from '#components/Quote.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { Invocation } from '#sections/Mantra/Invocation.jsx';
import { useAutoCycle } from '#sections/Mantra/useAutoCycle.js';
import './sun-within.css';

// Long enough to read the longest of them without hurry
const EACH_MS = 9000;

/**
 * Within the sun its name and Gurudev's sentence, a window's room between them. Then the sun gathers and stands on the paper, and round it stand the four
 * words of what giving does. One text at a time is in the sun: the section's own line, and the words of the one that is chosen. They come by themselves,
 * slowly, as the syllables of the mantra do on Panchakshari, until someone chooses.
 */
export function SunWithin({ id, words: { sanskrit, eyebrow, heading, intro, items, quote } }) {
  return (
    <section className="sun-within" id={id} aria-labelledby={headingId(id)}>
      <span className="sun-within__dark" data-nav="dark" />
      <Comes className="sun-within__head">
        {(isHere) => (
          <>
            <Invocation className="sun-within__sanskrit" text={sanskrit} written={isHere} />
            <p className="sun-within__eyebrow t-label" data-comes>{eyebrow}</p>
            <h2 className="t-title" id={headingId(id)} data-comes style={{ '--nth': 2 }}>{heading}</h2>
          </>
        )}
      </Comes>
      <Comes className="sun-within__quote">
        {() => <div data-comes><Quote quote={quote.text} name={quote.name} size="l" align="center" marks /></div>}
      </Comes>
      <Four intro={intro} items={items} id={id} />
    </section>
  );
}

/** What stands in it comes as it is seen: children(isHere). Until script is there, and without it, all of it is simply there. */
function Comes({ children, className, amount = 0.2 }) {
  const ref = useRef(null);
  const isSeen = useInView(ref, amount);
  const isHere = !useHydrated() || isSeen;
  return (
    <div ref={ref} className={cx('sun-comes', className)} data-waits={!isHere || undefined}>
      {children(isHere)}
    </div>
  );
}

function Four({ id, intro, items }) {
  // -1: none of them, and the section's own line stands in the middle
  const [picked, setPicked] = useState(-1);
  const [isChosen, setChosen] = useState(false);
  const whole = useRef(null);
  const calm = useReducedMotion();
  const walk = useCallback(() => setPicked((p) => (p + 2) % (items.length + 1) - 1), [items.length]);
  useAutoCycle(whole, items.length + 1, walk, { stopped: isChosen, off: calm, every: EACH_MS });
  const choose = (i) => {
    setChosen(true);
    setPicked(i === picked && isChosen ? -1 : i);
  };

  // By keyboard one comes to a word before the sun has gathered and the words are there: go to where they are
  const heart = useRef(null);
  const come = ({ target }) => target.matches(':focus-visible') && heart.current.scrollIntoView({ block: 'end' });

  return (
    <div ref={heart} className="sun-within__heart" onFocus={come}>
      <div ref={whole} className="sun-four" data-picked={picked >= 0 || undefined}>
        <div className="sun-four__middle" id={`${id}-middle`} aria-live={isChosen ? 'polite' : 'off'}>
          {[intro, ...items.map(({ text }) => text)].map((text, i) => (
            <p key={text} className="sun-four__text t-lede" data-on={i - 1 === picked || undefined} aria-hidden={i - 1 !== picked}>{text}</p>
          ))}
        </div>
        {items.map(({ title, hindi }, i) => (
          <div key={title} className="sun-four__one" style={{ '--i': i }} data-on={i === picked || undefined}>
            <p className="sun-four__hindi t-display" lang="hi">{hindi}</p>
            <h3 className="sun-four__title t-heading">
              <button type="button" className="sun-four__name" aria-pressed={i === picked} aria-controls={`${id}-middle`} onClick={() => choose(i)}>{title}</button>
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
}
