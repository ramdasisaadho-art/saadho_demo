import { useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { PlayRing } from '../../PlayRing.jsx';
import { isOnWay } from '../../phases.js';
import { cx } from '#lib/cx.js';
import { isByKeys } from '#lib/links.js';
import { WordButton } from './WordButton.jsx';
import { useFilmPlaces } from './useFilmPlaces.js';
import { useHandAtRest } from './useHandAtRest.js';
import './skies.css';
import './reading-sheet.css';

/**
 * The sheet over the page on which what is said is read, and the film finds its place. What is on it is the design's.
 * reading: useReadingSheet's. Its `phase` stands on the sheet as data-phase (../../phases.js): what is to look otherwise in one of them follows that
 * className: the design's own;  children: what is on the sheet
 * isAway: one reads elsewhere than where he is: what is pressed doesn't go to rest, the way back is among it
 * sky: the light one reads by (skies.css)
 * other, isOther: a second place for the film (useFilmPlaces.js)
 */
export function ReadingSheet({ reading, isAway = false, sky = 'day', className, style, other, isOther, children }) {
  const { given, sheet, place, onFocus, isOpen, phase } = reading;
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
      className={cx('reading', className, isOpen && phase !== 'laid' && 'is-open', isAtRest && 'is-at-rest', isWoken && 'is-woken', find.isOpen && 'is-finding')}
      data-phase={phase}
      data-sky={sky}
      style={style}
      onFocus={onFocus}
    >
      {children}
    </div>
  );
}

/** Play and pause, and how far he has come: the one place that says it. On the way to the theater it doesn't say yet that the film is waited
    for: most are ready by then. Face: how it is drawn (../../PlayRing.jsx) */
export const Hold = ({ reading, className, of, Face }) => {
  const { given, hold, goOn, phase } = reading;
  const film = isOnWay(phase) ? { ...given.film, isWaiting: false } : given.film;
  return <PlayRing ref={hold} Face={Face} className={cx('reading__hold', className)} film={film} of={of ?? given.talk.seconds} words={given.words} onPress={goOn} />;
};

/** The way out. */
export const Leave = ({ reading, className }) => (
  <button type="button" className={cx('reading__leave', className)} aria-label={reading.given.words.toPage} onClick={(e) => reading.leave(isByKeys(e))}>
    <PenIcon name="close" />
  </button>
);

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
