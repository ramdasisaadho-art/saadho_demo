import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { HandsWorlds } from './HandsWorlds.jsx';
import { useWorldsWay } from './useWorldsWay.js';
import './hands-first.css';

/** From one to the next: it lingers at both ends, and never quite stands still. */
const soft = (t) => 0.12 * t + 0.88 * (t * t * t * (t * (t * 6 - 15) + 10));

/**
 * The first screen. Hands, very large, and under them on the paper the names of what they give. As one scrolls, or swipes, or presses a name, the hands stay where they
 * are, and the world round them becomes the next.
 *
 * words: words.hero, its slides in this page's order;  name: the page's name;  onGift(button, event);  onAt(key): which one is on show
 * buttonRef: to the words with the first button (the phone's bar waits until it is gone)
 */
export function HandsFirst({ words, name, onGift, onShow, buttonRef }) {
  const { slides } = words;
  const worlds = useRef(null);
  const says = useRef([]);
  const names = useRef([]);
  const mark = useRef(null);
  const [on, setOn] = useState(0);
  const [first, ...rest] = name.split(/(?<=:) /);

  const markAt = useCallback((at) => {
    const [a, b] = [names.current[Math.floor(at)], names.current[Math.ceil(at)]];
    const t = soft(at % 1);
    const [left, top, wide, high] = ['offsetLeft', 'offsetTop', 'offsetWidth', 'offsetHeight'].map((side) => a[side] + (b[side] - a[side]) * t);
    mark.current.style.transform = `translate(${left}px, ${top + high}px) scaleX(${wide / 100})`;
  }, []);

  const { room, stage, go, swipe } = useWorldsWay(slides.length, (at) => {
    const i = Math.min(Math.floor(at), slides.length - 2);
    worlds.current.show(slides[i].key, slides[i + 1].key, soft(at - i));
    says.current.forEach((el, k) => el.style.setProperty('--off', (at - k).toFixed(4)));
    markAt(at);
    setOn(Math.round(at));
  });
  // (their size, once the letters are there)
  useLayoutEffect(() => {
    markAt(on);
    document.fonts?.ready.then(() => mark.current && markAt(on));
  }, [on, markAt]);
  useLayoutEffect(() => onShow?.(slides[on].key), [on, slides, onShow]);

  return (
    <section ref={room} className="hands-first" style={{ '--steps': slides.length - 1 }} aria-label={name}>
      <div ref={stage} className="hands-first__stage" {...swipe}>
        <div className="hands-first__picture" data-nav="picture">
          <HandsWorlds ref={worlds} places={slides.map(({ key }) => ({ place: key, world: key }))} opens eager />
        </div>
        <div className="hands-first__words" ref={buttonRef}>
          <h1 className="hands-first__name t-title">
            <span>{first}</span> <span>{rest.join(' ')}</span>
          </h1>
          <div className="hands-first__names" role="group" aria-label={words.label}>
            {slides.map(({ key, title }, i) => (
              <button
                key={key}
                ref={(el) => { names.current[i] = el; }}
                type="button"
                className={cx('hands-first__to t-meta', i === on && 'is-on')}
                aria-current={i === on || undefined}
                onClick={() => go(i)}
              >
                {title}
              </button>
            ))}
            <span ref={mark} className="hands-first__mark" aria-hidden="true" />
          </div>
          <div className="hands-first__gives">
            {slides.map(({ key, buttons }, i) => (
              <Button
                key={key}
                ref={(el) => { says.current[i] = el; }}
                className="hands-first__give"
                style={{ '--off': i === 0 ? 0 : -1 }}
                inert={i !== on}
                onClick={(e) => onGift(buttons[0], e)}
                iconAfter={<ArrowIcon />}
              >
                {buttons[0].label}
              </Button>
            ))}
          </div>
          <p className="hands-first__foot t-meta">
            <span>{words.note}</span> <span className="hands-first__hint" aria-hidden="true">{words.hint}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
