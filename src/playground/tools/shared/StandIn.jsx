import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import { lineAt } from '#components/talks/read/lineAt.js';
import { useFindIn } from '#components/talks/read/useFindIn.js';
import { cx } from '#lib/cx.js';
import { ReadDoor } from '#studies/talk/about/ReadDoor.jsx';
import { painting, pageWords, said, talk } from './talkToRead.js';
import { useClock } from './useClock.js';
import './brand-colours.css';
import './stand-in.css';

/** How far a hand scrolls away. */
const AWAY = 900;
const NAMES = { en: 'English', hi: 'हिन्दी' };

/**
 * A talk's page around a way of reading, with a film that is a still and a clock: it gives the design what the page
 * gives it (components/talks/read/README.md), and takes it to a state by pressing what a reader would.
 * Read: the design
 * and the state: { isOpen, second, isPlaying, isOver, language, find: the word looked for, isAway, near, inWhole, hour: the light it stands
 *   in, from 0, the day, to 1, the night; without it the evening goes by itself (components/talks/read/sheet/useRoomLight.js) }
 */
export function StandIn({ Read, isOpen = false, second: at = 0, isPlaying: runs = false, isOver = false, language: asked = 'en', find: looksFor, isAway = false, near = false, inWhole = false, hour }) {
  const { film, goTo } = useClock(talk.seconds, { first: { isOn: !isOver, isOver, second: at || null }, end: talk.seconds });
  const [language, setLanguage] = useState(asked);
  const lines = said[language];
  const [query, setQuery] = useState(null);
  const found = useFindIn(lines, query, lineAt(lines, at));
  const field = useRef(null);
  const button = useRef(null);
  const root = useRef(null);
  const box = useRef(null);

  const text = useMemo(
    () => ({
      lines,
      language,
      isRaw: true,
      built: null,
      wake: () => {},
      languages: Object.keys(said).map((key) => ({ key, name: NAMES[key], isOn: key === language, choose: () => setLanguage(key) })),
    }),
    [lines, language],
  );
  const find = {
    isOpen: query !== null,
    isOwn: true,
    query: query ?? '',
    count: found?.count ?? null,
    at: found?.at ?? 0,
    marks: found?.found,
    looked: found?.looked,
    field,
    button,
    type: setQuery,
    step: (by) => found?.next(by),
    open() {
      flushSync(() => setQuery(''));
      field.current?.focus({ preventScroll: true });
    },
    close() {
      flushSync(() => setQuery(null));
      button.current?.focus({ preventScroll: true });
    },
  };

  // To the state that is asked for, by what a reader would press
  useEffect(() => {
    let isLeft = false;
    const page = root.current;
    // With a pointer: by a key, what is opened would be ringed
    const press = (name) => page.querySelector(name)?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    setLanguage(asked);
    setQuery(null);
    // He comes to the end by his last words
    if (isOver) goTo(talk.seconds - 1, { isPlaying: true });
    else goTo(at, { isPlaying: runs, isOn: true });
    (async () => {
      // Not while React is drawing, for a press draws at once, nor before there are letters: nobody is so quick
      await document.fonts.ready;
      if (isLeft) return;
      press('.reading__to-now');
      if (isOpen) press('.read-door__button');
      else press('.reading.is-open .reading__leave');
      await new Promise((then) => setTimeout(then, looksFor || isAway || near ? 1300 : isOver ? 60 : 0));
      if (isLeft) return;
      if (isOver) goTo(talk.seconds, { isOver: true });
      if (looksFor) setQuery(looksFor);
      const room = page.querySelector('[data-said-room]');
      if (isAway && room) {
        room.dispatchEvent(new WheelEvent('wheel', { deltaY: AWAY, bubbles: true, cancelable: true }));
        room.scrollTop += AWAY;
      }
      if (near) (page.querySelector('.is-now ~ [data-piece]') ?? page.querySelector('[data-piece]'))?.setAttribute('data-as', 'hover');
    })();
    return () => {
      isLeft = true;
      page.querySelectorAll('[data-piece][data-as]').forEach((el) => el.removeAttribute('data-as'));
    };
  }, [isOpen, at, runs, isOver, asked, looksFor, isAway, near, goTo]);

  const context = useMemo(() => ({ words: pageWords, features: {} }), []);
  return (
    <TalksContext.Provider value={context}>
      <article ref={root} className={cx('container stand-in', Read.root)}>
        <div className="stand-in__box" ref={box}>
          <TalkStill talk={talk} soon className="film stand-in__film">
            {/* What YouTube shows of its own while the film is touched */}
            <span className="stand-in__own" aria-hidden="true">
              <span className="t-meta">{talk.title}</span>
              <span className="stand-in__way" style={{ '--stand-in-at': (film.second ?? 0) / talk.seconds }} />
            </span>
          </TalkStill>
        </div>
        <div className="stand-in__words">
          <Read Door={ReadDoor} words={pageWords.read} text={text} film={{ ...film, now: lineAt(lines, film.second) }} find={find} asked={null} share={share} shareTalk={share} talk={talk} page={{ root, film: box }} painting={painting} inWhole={inWhole} hour={hour} />
          <div>
            <h1 className="t-title-s">{talk.title}</h1>
            <p className="stand-in__summary t-body">{talk.summary}</p>
          </div>
        </div>
      </article>
    </TalksContext.Provider>
  );
}

/** The panel is the page's; here a press is only taken. */
const share = () => {};
