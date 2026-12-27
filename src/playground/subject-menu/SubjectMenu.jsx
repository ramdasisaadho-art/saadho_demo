import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { arrowsAlong } from '#sections/Talks/find/arrowsAlong.js';
import { useUnfolds } from '#sections/Talks/find/useUnfolds.js';
import './subject-menu.css';

const DOOR = '.subject-menu__door';

/** The hand has to rest on a topic this long before its subjects come, so that one may cross others on the way to them. */
const RESTS = 90;

/* TODO(component, mid): the site took one of these ways and it lives on as sections/Talks/find/PlaceDoors.jsx and
   PlaceTopics.jsx; the others here are still drawn by this copy (topics, subjects, one by one; some 50 equal lines of
   CSS). Export the topic and the subject from PlaceTopics.jsx and draw all ways with them, each way a class;
   useOpenPlace.js is there for what useOneByOne does. */
/**
 * The five places, each a line that unfolds to its topics and their subjects; one is open at a time. What each way of
 * laying them out has of its own is one stylesheet (menu-<way>.css); the rest is here and in subject-menu.css.
 * way:    how it lies and moves
 * places: [{ name, hint, topics: [{ key, name, on, link, tags }] }] (find/inPlaces.js, `byPlace`)
 * open:   the name of the open one, or null;  show(name): the press on one;  label: what they are, read aloud
 * steps:  one topic at a time shows its subjects, beside the topics: the one under the hand, or that the keyboard is on
 * all:    the word for all there is in a topic. Where the CSS says --one-by-one (a phone), a press on a topic unfolds its
 *         subjects under it, and that word before them leads to all of its talks
 */
export function SubjectMenu({ way, places, open, show, label, steps, all }) {
  const whole = useRef(null);
  const id = useId();
  const oneByOne = useOneByOne(whole);
  const [topic, setTopic] = useState(() => chosenIn(places, open));
  // The one before is there until it has gone by light
  const [now, setNow] = useState(open);
  const [was, setWas] = useState(null);
  if (open !== now) {
    setWas(now);
    setNow(open);
    setTopic(chosenIn(places, open));
  }
  const rests = useRef(0);
  useUnfolds(whole, { told: `${now} ${topic}` });
  return (
    <div className={cx('subject-menu', `menu-${way}`)} data-opened={open ? '' : undefined} data-one-by-one={oneByOne ? '' : undefined} ref={whole}>
      <ul className="subject-menu__all" aria-label={label} onKeyDown={(e) => e.target.matches(DOOR) && arrowsAlong(e, DOOR)}>
        {places.map(({ name, hint, topics }, i) => {
          const isOpen = name === now;
          const shown = isOpen ? topic : chosenIn(places, name);
          return (
            <li key={name} className="subject-menu__place" data-glides data-open={isOpen || undefined}>
              <button type="button" className="subject-menu__door" aria-expanded={isOpen} aria-controls={`${id}-${i}`} onClick={() => show(name)}>
                <span className="subject-menu__name t-body" data-said>
                  <span className="subject-menu__said">
                    {name}
                    <BrushLine />
                  </span>
                </span>
                <span className="subject-menu__hint t-meta">{hint}</span>
                <PenIcon name="down" />
              </button>
              <div className="subject-menu__room" id={`${id}-${i}`} data-unfolds>
                {(isOpen || name === was) && (
                  <div className="subject-menu__topics" role="group" aria-label={name} data-of={name} data-away={!isOpen || undefined} inert={!isOpen} onPointerLeave={() => clearTimeout(rests.current)}>
                    {topics.map((one, k) => {
                      const props = { topic: one, nth: k, id: `${id}-${one.key}`, all };
                      const near = () => setTopic(one.key);
                      const rest = () => {
                        clearTimeout(rests.current);
                        rests.current = setTimeout(near, RESTS);
                      };
                      if (oneByOne) return <Topic key={one.key} {...props} isStep isShown={one.key === shown} press={() => setTopic(one.key === shown ? null : one.key)} />;
                      if (steps) return <Topic key={one.key} {...props} isStep isShown={one.key === (shown ?? topics[0].key)} near={near} rest={rest} />;
                      return <Topic key={one.key} {...props} isShown />;
                    })}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The topic with what is chosen in it, of a place. */
const chosenIn = (places, name) => places.find((place) => place.name === name)?.topics.find(({ on, tags }) => on || tags.some((tag) => tag.on))?.key ?? null;

/** Whether there is so little room that a place shows its topics alone: the CSS says it of what it lies in (--one-by-one). */
function useOneByOne(whole) {
  const [is, set] = useState(false);
  useLayoutEffect(() => {
    const all = whole.current.firstElementChild;
    const ask = () => set(getComputedStyle(all).getPropertyValue('--one-by-one').trim() === '1');
    ask();
    // It changes the menu's height, so not while that is being seen
    let frame = 0;
    const seen = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(ask);
    });
    seen.observe(whole.current);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
    };
  }, [whole]);
  return is;
}

/** isStep: its subjects are there only while it isShown: by a press (press), or as one is near it (near, rest). */
function Topic({ topic, nth, id, all, isStep, isShown, press, near, rest }) {
  const does = isStep && { 'aria-controls': id, 'aria-expanded': isShown };
  const onClick = press && ((e) => {
    e.preventDefault();
    press();
  });
  return (
    <div className="subject-menu__topic" data-glides={isStep || undefined} data-shown={(isStep && isShown) || undefined} style={{ '--nth': nth }}>
      <One one={topic} className="subject-menu__heading" data-said data-comes={0} {...does} {...(onClick && { onClick })} onFocus={near} onPointerEnter={rest} goes={!press} opens={Boolean(press)} />
      <div className="subject-menu__in" id={id} data-unfolds={isStep || undefined}>
        <ul className="subject-menu__words" data-of={topic.key} data-away={!isShown || undefined} inert={!isShown}>
          {press && (
            <li data-comes={0}>
              <One one={{ ...topic, name: all }} />
            </li>
          )}
          {topic.tags.map((tag, j) => (
            <li key={tag.key} data-comes={j + 1}>
              <One one={tag} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** A topic or a subject. goes: the brush's arrow is drawn on after it, for the hand and the keyboard; opens: it unfolds. */
function One({ one: { key, name, count, on, link }, goes, opens, className, ...rest }) {
  const isPale = count === 0 && !on;
  return (
    <a className={cx('subject-menu__one t-body-s', className, on && 'is-on')} data-subject={key} {...(isPale ? { 'aria-disabled': true } : link)} {...rest}>
      <span className="subject-menu__word">
        {name}
        <BrushLine />
        {goes && <ArrowIcon className="icon-arrow--sm subject-menu__goes" />}
      </span>
      {opens && <PenIcon name="down" />}
    </a>
  );
}
