import { useRef, useState } from 'react';
import { Quote } from '#components/Quote.jsx';
import { cx } from '#lib/cx.js';
import { useReached } from './useReached.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { WarmPicture } from './WarmPicture.jsx';
import { createWarmth } from './warmth.js';
import './warm-power.css';

/** From the hands up to the face. */
const BACK = { ms: 4400, after: 500 };

/**
 * "Dāna transforms the one who gives": the photograph once more, near to the one who gives, who is still in the cold. As it comes into sight the warmth comes
 * back, once: from the hands along the sleeve, to the face. Under it the quotation, and the four gifts, one at a time, by their names.
 * words: words.dana
 */
export function WarmPower({ words }) {
  const [warmth] = useState(() => {
    const made = createWarmth();
    // She has the shawl already
    made.of('winter').go('first');
    return made;
  });
  const picture = useRef(null);
  const frame = useRef(null);
  const names = useRef([]);
  const [at, setAt] = useState(0);
  const [isBack, setBack] = useState(false);
  const { items } = words;

  useReached(frame, () => {
    setBack(true);
    warmth.of('winter').go('back', prefersReducedMotion() ? {} : BACK);
    picture.current?.wake();
  });

  function onKeyDown(e) {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = (at + by + items.length) % items.length;
    setAt(to);
    names.current[to].focus();
  }

  // The finger goes across the words, and the next comes
  const from = useRef(null);
  const onTouchStart = (e) => { from.current = [e.touches[0].clientX, e.touches[0].clientY]; };
  function onTouchEnd(e) {
    const [x, y] = [e.changedTouches[0].clientX - from.current[0], e.changedTouches[0].clientY - from.current[1]];
    if (Math.abs(x) > 44 && Math.abs(x) > 1.6 * Math.abs(y)) setAt((now) => Math.min(items.length - 1, Math.max(0, now + (x < 0 ? 1 : -1))));
  }

  return (
    <section id="power" className="warm-power" data-nav="dark" data-back={isBack || undefined} aria-labelledby={headingId('power')}>
      <div className="warm-power__scene" ref={frame}>
        <WarmPicture ref={picture} show="winter" warmth={warmth} mist={0.6} />
        <div className="warm-power__shade" />
      </div>
      <div className="container warm-power__in">
        <header className="warm-power__head">
          <p className="warm-power__eyebrow t-label">{words.eyebrow}</p>
          <h2 className="t-title" id={headingId('power')}>{words.heading}</h2>
        </header>
        <Quote className="warm-power__quote" quote={words.quote.text} name={words.quote.name} size="m" marks />
        <div className="warm-gifts">
          <p className="warm-gifts__lead t-body-s">{words.intro}</p>
          <div className="warm-gifts__names" role="tablist" aria-orientation="vertical" aria-label={words.heading} onKeyDown={onKeyDown}>
            {items.map(({ title, hindi }, i) => (
              <button
                key={hindi}
                ref={(el) => { names.current[i] = el; }}
                type="button"
                role="tab"
                id={`warm-gift-${i}`}
                className="warm-gifts__name t-heading"
                aria-selected={i === at}
                aria-controls={`warm-gift-${i}-says`}
                tabIndex={i === at ? 0 : -1}
                onClick={() => setAt(i)}
              >
                <span>{title}</span> <span className="warm-gifts__hindi t-meta" lang="hi">{hindi}</span>
              </button>
            ))}
          </div>
          <div className="warm-gifts__all" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            {items.map(({ title, hindi, text }, i) => (
              <div key={title} id={`warm-gift-${i}-says`} role="tabpanel" aria-labelledby={`warm-gift-${i}`} className={cx('warm-gifts__one', i === at && 'is-on')} inert={i !== at}>
                <h3 className="t-heading">{title} <span className="warm-gifts__hindi" lang="hi">{hindi}</span></h3>
                <p className="t-body">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
