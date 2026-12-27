import { useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { PlayRing } from '../../PlayRing.jsx';
import { FindIn } from '../FindIn.jsx';
import { cx } from '#lib/cx.js';
import { isByKeys } from '#lib/links.js';
import { WordButton } from './WordButton.jsx';
import { useFilmPlaces } from './useFilmPlaces.js';
import { useHandAtRest } from './useHandAtRest.js';
import './skies.css';
import './reading-sheet.css';

/**
 * The sheet over the page on which what is said is read, and the film finds its place. What is on it is the design's.
 * reading: useReadingSheet's;  className: the design's own;  children: what is on the sheet
 * isAway: one reads elsewhere than where he is: what is pressed doesn't go to rest, the way back is among it
 * sky, night: what it is read under (skies.css), and the dark at that painting's top, if it has one
 * other, isOther: a second place for the film (useFilmPlaces.js)
 */
export function ReadingSheet({ reading, isAway = false, sky = 'valley', night, className, style, other, isOther, children }) {
  const { given, sheet, place, onFocus, isOpen } = reading;
  const { words, film, find } = given;
  useFilmPlaces({ sheet, place, other, box: given.page.film, isOther, isOpen });
  const isAtRest = useHandAtRest(sheet, isOpen && film.isPlaying && !isAway && !(find.isOpen && find.isOwn));
  // The first time, what is pressed comes after his words; woken from rest, at once
  const [isWoken, setWoken] = useState(false);
  if (isWoken !== (isOpen && (isWoken || isAtRest))) setWoken(!isWoken);
  return (
    <div
      ref={sheet}
      role="dialog"
      aria-label={words.title}
      inert={!isOpen}
      className={cx('reading', className, isOpen && 'is-open', isAtRest && 'is-at-rest', isWoken && 'is-woken', film.isPlaying && 'is-playing', find.isOpen && 'is-finding')}
      data-sky={sky}
      style={{ '--night': night, ...style }}
      onFocus={onFocus}
    >
      {children}
    </div>
  );
}

/** The words found in a piece, as Marked takes them. */
export const marksOf = (marks, n) => marks.get(n)?.map(({ mark }) => mark);

/** Play and pause, and how far he has come: the one place that says it. */
export const Hold = ({ reading, className, of, Face }) => {
  const { given, hold, goOn } = reading;
  return <PlayRing ref={hold} Face={Face} className={cx('reading__hold', className)} film={given.film} of={of ?? given.talk.seconds} words={given.words} onPress={goOn} />;
};

/** The way out. */
export const Leave = ({ reading, className }) => (
  <button type="button" className={cx('reading__leave', className)} aria-label={reading.given.words.toPage} onClick={(e) => reading.leave(isByKeys(e))}>
    <PenIcon name="close" />
  </button>
);

/** "Find a word", or, once it is asked for, its field. */
export const Find = ({ reading, className }) => {
  const { words, find } = reading.given;
  return find.isOpen ? (
    <div className={cx('reading__field', className)}>
      <FindIn words={words} find={find} line />
    </div>
  ) : (
    <WordButton className={className} ref={find.button} icon={<PenIcon name="search" />} onClick={find.open}>
      {words.find}
    </WordButton>
  );
};

/** The other language of what is said; nothing where there is one. */
export const Other = ({ reading, className }) => {
  const { words, text } = reading.given;
  const other = text.languages.find((one) => !one.isOn);
  return (
    other && (
      <WordButton className={cx('reading__other', className)} onClick={other.choose}>
        <span className="visually-hidden">{words.readIn} </span>
        <span key={other.key} className="arrive" lang={other.key}>
          {other.name}
        </span>
      </WordButton>
    )
  );
};

/** The way back to what is being said. The keyboard isn't left on it as it goes. ref: where it stands in place of Find, the
    keyboard comes to it from the field (`find.button`) */
export const ToNow = ({ reading, onBack, className, children, ref }) => (
  <button
    type="button"
    ref={ref}
    className={cx('reading__to-now t-body-s arrive', className)}
    onClick={(e) => {
      reading.hold.current.focus({ preventScroll: true, focusVisible: isByKeys(e) });
      onBack();
    }}
  >
    {children ?? reading.given.words.toNow}
  </button>
);

/** The painting it is read under, drawn as wide as the design says. Its light waits until it is there, on a slow line too. */
export function Valley({ painting, className }) {
  const [isThere, setThere] = useState(false);
  return (
    <div className={cx('reading__valley', isThere && 'is-there', className)}>
      <img ref={(img) => img?.complete && setThere(true)} src={painting.src} alt="" decoding="async" onLoad={() => setThere(true)} />
    </div>
  );
}
