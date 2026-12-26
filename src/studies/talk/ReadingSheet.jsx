import { useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { PlayRing } from '#components/talks/PlayRing.jsx';
import { FindIn } from '#components/talks/read/FindIn.jsx';
import { cx } from '#lib/cx.js';
import { DuskTool } from './DuskTool.jsx';
import { Passing } from './Passing.jsx';
import { useFilmPlaces } from './useFilmPlaces.js';
import { useHandAtRest } from './useHandAtRest.js';
import { isByKeys } from './useReadingSheet.js';
import './read-dusk.css';
import './skies.css';
import './reading-sheet.css';

/**
 * Reading what is said: on the page one sentence stands under the film, the one being said, as `dusk` has it; a press, and
 * a sheet lies over the page, on which the film finds its place. What is on it is the design's.
 * reading: useReadingSheet's;  className: the design's own;  children: what is on the sheet
 * isAway: one reads elsewhere than where he is: what is pressed doesn't go to rest, the way back is among it
 * isNamed: on the page its name stands over the sentence, not under it: the design has its words after others (page areas)
 * sky, night: what it is read under (skies.css), and the dark at that painting's top, if it has one
 * other, isOther: a second place for the film (useFilmPlaces.js)
 */
export function ReadingSheet({ reading, isAway = false, isNamed, sky = 'valley', night, className, style, other, isOther, children }) {
  const { given, pieces, now, marks, looked, sheet, place, opener, said, onFocus, isOpen, draw, open } = reading;
  const { words, text, film, find } = given;
  const piece = pieces?.[now];
  useFilmPlaces({ sheet, place, other, box: given.page.film, isOther, isOpen });
  const isAtRest = useHandAtRest(sheet, isOpen && film.isPlaying && !isAway && !(find.isOpen && find.isOwn));
  // The first time, what is pressed comes after his words; woken from rest, at once
  const [isWoken, setWoken] = useState(false);
  if (isWoken !== (isOpen && (isWoken || isAtRest))) setWoken(!isWoken);
  return (
    <section className="read-dusk" aria-label={words.title}>
      <div className={cx('read-dusk__rest', isNamed && 'read-dusk__rest--named', isOpen && 'is-gone')}>
        {/* A press on the sentence does what the button does */}
        <div className="read-dusk__said" ref={said} onClick={open} onPointerEnter={draw}>
          {piece && (
            <Passing name={`${text.language} ${now}`} className="t-highlight" lang={text.language}>
              <Marked text={piece.text} marks={marksOf(marks, now)} at={looked?.piece === now ? looked.n : undefined} />
            </Passing>
          )}
        </div>
        <DuskTool ref={opener} aria-haspopup="dialog" onClick={open} onPointerEnter={draw} onFocus={draw}>
          {words.title}
          {isNamed && <ArrowIcon />}
        </DuskTool>
      </div>
      <h2 className="read-dusk__name t-heading">{words.title}</h2>
      {!text.lines && <div className="read-dusk__built">{text.built}</div>}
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
    </section>
  );
}

/** The words found in a piece, as Marked takes them. */
export const marksOf = (marks, n) => marks.get(n)?.map(({ mark }) => mark);

/** Play and pause, and how far he has come: the one place that says it. */
export const Hold = ({ reading, className, of }) => {
  const { given, hold, goOn } = reading;
  return <PlayRing ref={hold} className={cx('reading__hold', className)} film={given.film} of={of ?? given.talk.seconds} words={given.words} onPress={goOn} />;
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
    <DuskTool className={className} ref={find.button} icon={<PenIcon name="search" />} onClick={find.open}>
      {words.find}
    </DuskTool>
  );
};

/** The other language of what is said; nothing where there is one. */
export const Other = ({ reading, className }) => {
  const { words, text } = reading.given;
  const other = text.languages.find((one) => !one.isOn);
  return (
    other && (
      <DuskTool className={cx('reading__other', className)} onClick={other.choose}>
        <span className="visually-hidden">{words.readIn} </span>
        <span lang={other.key}>{other.name}</span>
      </DuskTool>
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

/** The painting it is read under, drawn as wide as the design says. */
export const Valley = ({ painting, className }) => (
  <div className={cx('reading__valley', className)}>
    <img src={painting.src} alt="" decoding="async" />
  </div>
);
