import { useImperativeHandle, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { HandsNames } from './HandsNames.jsx';
import { HandsWorlds } from './HandsWorlds.jsx';
import { useWorldsWay } from './useWorldsWay.js';
import './hands-first.css';

/** From one to the next: it lingers at both ends, and never quite stands still. */
const soft = (t) => 0.12 * t + 0.88 * (t * t * t * (t * (t * 6 - 15) + 10));

/**
 * The first screen. Hands, very large, and under them on the paper the names of what they give. As one scrolls, or swipes, or presses a name, the hands stay where they
 * are, and the world round them becomes the next.
 *
 * words: words.hero, its slides in this page's order;  name: the page's name;  onGift(button, event)
 * ref: { contains(el), lies() }: whether an element is in it; which world is on show, and where it lies in the window (HandsWorlds), or null once one has gone on
 * buttonRef: to the words with the first button (the phone's bar waits until it is gone)
 */
export function HandsFirst({ words, name, onGift, buttonRef, ref }) {
  const { slides } = words;
  const worlds = useRef(null);
  const says = useRef([]);
  const names = useRef(null);
  const [on, setOn] = useState(0);
  const [first, ...rest] = name.split(/(?<=:) /);

  const { room, stage, go, swipe } = useWorldsWay(slides.length, (at) => {
    const i = Math.min(Math.floor(at), slides.length - 2);
    worlds.current.show(slides[i].key, slides[i + 1].key, soft(at - i));
    says.current.forEach((el, k) => el.style.setProperty('--off', (at - k).toFixed(4)));
    names.current.markAt(i + soft(at - i));
    setOn(Math.round(at));
  });
  // Where the hands on show are in the window, for what takes them on from here
  useImperativeHandle(ref, () => ({
    contains: (el) => stage.current.contains(el),
    lies() {
      const { top, bottom } = stage.current.getBoundingClientRect();
      return top > -window.innerHeight * 0.4 && bottom > window.innerHeight * 0.6 ? { key: slides[on].key, ...worlds.current.lies(slides[on].key) } : null;
    },
  }));

  return (
    <section className="hands-first" style={{ '--steps': slides.length - 1 }} aria-label={name}>
      <div ref={room} className="hands-first__room" />
      <div ref={stage} className="hands-first__stage" {...swipe}>
        <div className="hands-first__picture" data-nav="picture">
          <HandsWorlds ref={worlds} places={slides.map(({ key }) => ({ place: key, world: key }))} opens eager />
        </div>
        <div className="hands-first__words" ref={buttonRef}>
          <h1 className="hands-first__name t-title">
            <span>{first}</span> <span>{rest.join(' ')}</span>
          </h1>
          <HandsNames ref={names} className="hands-first__names" items={slides} on={on} label={words.label} onChoose={(i) => go(i)} />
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
            <span className="hands-first__hint t-meta" aria-hidden="true">{words.hint}</span>
          </div>
          <p className="hands-first__foot t-meta">{words.note}</p>
        </div>
      </div>
    </section>
  );
}
