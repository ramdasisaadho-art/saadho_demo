import { useImperativeHandle, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { cx } from '#lib/cx.js';
import { Facts } from '../../given/Facts.jsx';
import { HandsNames } from './HandsNames.jsx';
import { HandsWorlds } from './HandsWorlds.jsx';
import { showsOne } from './showsOne.js';
import { useWorldsWay } from './useWorldsWay.js';
import './hands-first.css';

/** From one to the next: it lingers at both ends, and never quite stands still. */
const soft = (t) => 0.12 * t + 0.88 * (t * t * t * (t * (t * 6 - 15) + 10));

/**
 * The first screen. Hands, very large, and under them on the paper what they give: its name in the row of names, what it is, and the button to it. As one scrolls,
 * or swipes, or presses a name, the hands stay where they are, and the world round them becomes the next, and with it the words.
 *
 * words: words.hero, its slides in this page's order;  name: the page's name;  onGift(button, event)
 * ref: { contains(el), lies() }: whether an element is in it; which world is on show, and where it lies in the window (HandsWorlds), or null once one has gone on
 * buttonRef: to the words with the first button (the phone's bar waits until it is gone)
 */
export function HandsFirst({ words, name, onGift, buttonRef, ref }) {
  const { slides } = words;
  const worlds = useRef(null);
  const names = useRef(null);
  const says = useRef([]);
  const [on, setOn] = useState(0);
  const [first, ...rest] = name.split(/(?<=:) /);

  const { room, stage, go, swipe } = useWorldsWay(slides.length, (at) => {
    const i = Math.min(Math.floor(at), slides.length - 2);
    const to = soft(at - i);
    worlds.current.show(slides[i].key, slides[i + 1].key, to);
    names.current.markAt(i + to);
    showsOne(says.current, i + to);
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
          <div className="hands-first__says">
            {slides.map(({ key, line, last, facts }, i) => (
              <div key={key} ref={(el) => { says.current[i] = el; }} className="hands-first__one">
                <p className="t-body-s">{line}</p>
                {last && <p className="hands-first__last t-body-s">{last}</p>}
                {facts && <Facts className="t-body-s" facts={facts} whole />}
              </div>
            ))}
          </div>
          <div className="hands-first__gives">
            <Button
              className="hands-first__give"
              faces={Object.fromEntries(slides.map(({ key, buttons }) => [key, { label: buttons[0].label, icon: <ArrowIcon /> }]))}
              face={slides[on].key}
              onClick={(e) => onGift(slides[on].buttons[0], e)}
            />
            {slides.map(({ key, buttons: [, more] }) => more && <MoreLink key={key} className={cx('hands-first__more', key === slides[on].key && 'is-on')} label={more.label} href={more.to} />)}
          </div>
          <p className="hands-first__foot t-meta">{words.note} <span className="hands-first__hint" aria-hidden="true">{words.hint}</span></p>
        </div>
      </div>
    </section>
  );
}
