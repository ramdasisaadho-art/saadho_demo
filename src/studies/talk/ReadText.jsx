import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { FindIn } from '#components/talks/read/FindIn.jsx';
import { lineAt } from '#components/talks/read/lineAt.js';
import { bring, isInSight, lineIn } from '#components/talks/read/readingRoom.js';
import { ToNow } from '#components/talks/read/ToNow.jsx';
import { useInSight } from '#components/talks/read/useInSight.js';
import { cx } from '#lib/cx.js';
import { ms, token } from '#lib/motion.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { TextLines } from './TextLines.jsx';
import { useBeginning } from './useBeginning.js';
import './read-text.css';

/** How long the page takes to go to a line, in ms: as slow as the flame goes down (text-lines.css). */
const PACE = 900;

const firstInSight = (list) => [...list.querySelectorAll('.text-line')].find((line) => isInSight(line)) ?? list.querySelector('.text-line');

/** Light goes out of these, or comes back into them. */
const lightOf = (parts, [from, to], how) => parts.map((part) => part.animate([{ opacity: from }, { opacity: to }], { easing: token('--ease-tone'), ...how }));
/** Resolves once it is out of them, with what brings it back. */
const goOut = async (parts) => {
  const gone = lightOf(parts, [1, 0], { duration: ms('--dur-quick'), fill: 'forwards' });
  await Promise.all(gone.map((one) => one.finished));
  return () => {
    gone.forEach((one) => one.cancel());
    lightOf(parts, [0, 1], { duration: ms('--dur-slow') });
  };
};

/**
 * Reading what is said as a page: it runs on the paper itself, under the film. At rest there is its beginning, which
 * keeps up with the film; "Read on" opens it (README.md of src/components/talks/read says what it is given).
 */
export function ReadText(given) {
  const { talk, words, text, film, find, asked, share, page } = given;
  const id = useId();
  const { wake, lines, language } = text;
  useEffect(() => wake(), [wake]);

  const [chosen, setOpen] = useState(null);
  const isOpen = chosen ?? Boolean(asked);
  // While it opens it is moved from here, and by nothing else
  const [isOpening, setOpening] = useState(false);

  const root = useRef(null);
  const head = useRef(null);
  const tools = useRef(null);
  const place = useRef(null);
  const list = useRef(null);
  const onButton = useRef(null);
  const { isAway, back } = useInSight(list, given, { isOpen: isOpen && !isOpening, begins: Boolean(asked), pace: PACE });
  const shown = useBeginning(place, list, { now: film.now, lines, isOpen });

  /** Opens the text. What was read in its window stays where it is on the screen, and the rest comes to light round it. */
  const open = async ({ goesOn }) => {
    const { from } = shown;
    // From the middle of a talk there is more text over the window than there is room: what stood there gives way
    const comeBack = from > 0 ? await goOut([head.current, tools.current, page.about.current]) : null;
    const seen = place.current.getBoundingClientRect();
    const first = lineIn(list.current, Math.max(0, film.now));
    const { top } = first.getBoundingClientRect();
    // One who has read down to where it dissolved reads on there; else what is read next comes up to be read
    const comesUp = goesOn && (isInSight(first) || top > 0);
    flushSync(() => {
      setOpen(true);
      setOpening(true);
    });
    window.scrollTo({ top: window.scrollY + first.getBoundingClientRect().top - top, behavior: 'instant' });
    comeBack?.();
    list.current.querySelectorAll('.text-line').forEach((line) => {
      const { top, bottom } = line.getBoundingClientRect();
      if (bottom < 0 || top > window.innerHeight) return;
      const far = Math.max(seen.top - bottom, top - seen.top - seen.height * 0.4, 0);
      if (far) line.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms('--dur-bloom'), delay: far / 2, easing: token('--ease-tone'), fill: 'backwards' });
    });
    if (goesOn) {
      const next = comesUp ? first : firstInSight(list.current);
      next.querySelector('.text-line__at').focus({ preventScroll: true });
      if (comesUp) bring(first, { pace: PACE });
    }
    setOpening(false);
  };

  /** Back to the film, and the text is its beginning again. */
  const fold = async () => {
    const comeBack = await goOut([root.current]);
    if (find.isOpen) find.close();
    flushSync(() => setOpen(false));
    window.scrollTo({ top: 0, behavior: 'instant' });
    comeBack();
    onButton.current?.focus({ preventScroll: true });
  };

  // A word that is found may be anywhere in the text
  const isFound = Boolean(find.looked);
  const opened = useRef(open);
  opened.current = open;
  useEffect(() => {
    // Once React has done with this: the film is moved by measuring what has been drawn
    if (isFound && !isOpen && shown) queueMicrotask(() => opened.current({ goesOn: false }));
  }, [isFound]); // eslint-disable-line react-hooks/exhaustive-deps

  // The other language, at the same time of the talk, and at the same place on the screen
  const other = text.languages.find((one) => !one.isOn);
  const turning = useRef(null);
  const turn = async () => {
    const read = isOpen && firstInSight(list.current);
    const at = read && { second: lines[read.dataset.line][0], y: read.getBoundingClientRect().top };
    const comeBack = await goOut([place.current]);
    turning.current = { at, comeBack };
    other.choose();
  };
  useLayoutEffect(() => {
    const { at, comeBack } = turning.current ?? {};
    turning.current = null;
    if (!comeBack) return;
    // Only if one has read past its beginning: else it stays at its beginning
    const line = at && at.y < 200 && lineIn(list.current, lineAt(lines, at.second));
    if (line) window.scrollTo({ top: window.scrollY + line.getBoundingClientRect().top - at.y, behavior: 'instant' });
    comeBack();
  }, [lines]); // eslint-disable-line react-hooks/exhaustive-deps

  const isWith = film.isPlaying && film.now >= 0 && !isAway;
  return (
    <section ref={root} className={cx('read-text', isOpen ? 'is-open' : 'is-shut', find.isOpen && 'is-finding')} aria-labelledby={`${id}-title`}>
      <div className="read-text__head" ref={head}>
        <h2 className="t-heading" id={`${id}-title`}>{words.title}</h2>
        {text.isRaw && <p className="read-text__note t-body-s">{words.raw}</p>}
      </div>

      <div className="read-text__tools" ref={tools}>
        <div className="read-text__row t-body-s">
          {find.isOpen ? (
            <FindIn words={words} find={find} line />
          ) : (
            <>
              <Tool className="read-text__find" ref={find.button} onClick={find.open} icon="search">{words.find}</Tool>
              {other && (
                <Tool onClick={turn}>
                  <span className="visually-hidden">{words.readIn} </span>
                  <span lang={other.key}>{other.name}</span>
                </Tool>
              )}
            </>
          )}
        </div>
        {isOpen && (
          <div className="read-text__row read-text__row--film t-body-s">
            {film.isOn && <span className="read-text__where">{say(words.at, { n: timeOf(film.second ?? 0), all: timeOf(talk.seconds) })}</span>}
            <Tool className="read-text__home" onClick={fold} icon="widen">{words.toFilm}</Tool>
          </div>
        )}
      </div>

      <div className={cx('read-text__place', shown?.from > 0 && 'is-within')} ref={place}>
        <div className="read-text__runs" style={shown ? { '--from': `${-shown.from}px` } : undefined}>
          {lines ? <TextLines key={language} ref={list} {...{ words, text, film, find, share, isWith, shown }} /> : text.built}
        </div>
      </div>

      {!isOpen && (
        <button type="button" className="read-text__on t-body" ref={onButton} aria-expanded="false" onClick={() => shown && open({ goesOn: true })}>
          <span>
            {words.readOn}
            <InkLine />
          </span>
          <PenIcon name="down" />
        </button>
      )}

      {isOpen && <ToNow isOn={isAway} words={words} page={page} onClick={back} />}
    </section>
  );
}

/** The class it puts on the page, for how the page is laid out around it. */
ReadText.root = 'read-text-page';

/** Something to do with the text: a word, and the brush's line under it as one comes near. No box. */
const Tool = ({ icon, className, children, ...button }) => (
  <button type="button" {...button} className={cx('read-text__tool', className)}>
    {icon && <PenIcon name={icon} />}
    <span>
      {children}
      <InkLine />
    </span>
  </button>
);
