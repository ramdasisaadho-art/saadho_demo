import { useCallback, useEffect, useMemo, useState } from 'react';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { timeOf } from '#lib/talks/tell.js';
import { GivesWay } from './GivesWay.jsx';
import { doored } from '#components/talks/read/Doored.jsx';
import { Room } from '#components/talks/read/sheet/Room.jsx';
import { Said } from '#components/talks/read/sheet/Said.jsx';
import { atRest, useFlow } from '#components/talks/read/sheet/useFlow.js';
import { sectionOf, sectionsOf } from './sectionsOf.js';
import './read-sections.css';

/** Read aloud: where the arrows go. */
const LABELS = { before: 'The part before', next: 'The next part' };

/**
 * The talk in its parts: under the film a line of the brush for each, as long as it takes, inked as far as he has come; the part one is in
 * has one of his own sentences for its name, and under it is what is said in it. The arrows go from part to part.
 */
function SectionsSheet(given) {
  const { text, talk } = given;
  const { pieces } = given.sentences;
  const sections = useMemo(() => sectionsOf(text.lines, pieces, talk.seconds), [text.lines, pieces, talk.seconds]);
  const step = useCallback(
    (n, by) => {
      const own = sectionOf(sections, n);
      // Back: first to the beginning of the one he is in
      if (by < 0 && n > sections[own].first + 1) return sections[own].first;
      return sections[own + by]?.first ?? -1;
    },
    [sections],
  );
  const { open, along, room, list } = useFlow(given, { step });
  const { reading, led } = open;
  const { isOpen, now } = reading;

  // Someone who reads elsewhere is told where
  const [seen, setSeen] = useState(null);
  useEffect(() => {
    if (!isOpen || !along.isFree) return;
    const el = room.current;
    const look = () => setSeen(atRest(el, list.current));
    look();
    el.addEventListener('scroll', look, { passive: true });
    return () => el.removeEventListener('scroll', look);
  }, [isOpen, along.isFree, room, list]);
  const [near, setNear] = useState(null);
  const own = sectionOf(sections, led ?? (along.isFree ? (seen ?? now) : now));
  const shown = near ?? own;

  return (
    <Room
      name="sections"
      open={open}
      isAway={along.isAway}
      onBack={along.back}
      room={room}
      flows
      labels={LABELS}
      over={
        <div className="reading-sky__over read-sections">
          <Strokes {...{ sections, own, setNear }} second={reading.given.film.isOver ? talk.seconds : (reading.given.film.second ?? 0)} onPress={(n) => reading.press(sections[n].first)} lang={text.language} />
          <GivesWay name={`${text.language} ${shown}`} className="read-sections__name t-statement-s" lang={text.language}>
            {sections[shown].name}
          </GivesWay>
        </div>
      }
    >
      <Said key={text.language} ref={list} reading={reading} isFull={along.isFree || led !== null} hasTimes className="read-sections__said t-body" />
    </Room>
  );
}

export const ReadSections = doored(SectionsSheet);

/** A line of the brush for each part. A press goes there; the pointer or the keyboard on one shows its name. */
const Strokes = ({ sections, own, second, setNear, onPress, lang }) => (
  <div className="read-sections__strokes" onPointerLeave={() => setNear(null)}>
    {sections.map(({ at, lasts, name }, n) => (
      <button
        key={n}
        type="button"
        className={cx('read-sections__stroke', n === own && 'is-now')}
        style={{ '--lasts': lasts, '--read-sections-at': Math.round(Math.min(1, Math.max(0, (second - at) / lasts)) * 1000) / 1000 }}
        aria-current={n === own || undefined}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(n)}
        onFocus={(e) => e.target.matches(':focus-visible') && setNear(n)}
        onBlur={() => setNear(null)}
        onClick={() => onPress(n)}
      >
        <span className="visually-hidden" lang={lang}>{timeOf(at)} {name}</span>
        <InkLine />
        <InkLine className="read-sections__inked" />
      </button>
    ))}
  </div>
);
