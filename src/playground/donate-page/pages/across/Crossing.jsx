import { useCallback, useLayoutEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { Photo } from '#components/Photo.jsx';
import { photoOf } from './photos.js';
import './crossing.css';

/**
 * How wide the word is for each px of its size, written on the crossing as --em: its size follows from that and from the room there is (crossing.css), so any
 * word, and any amount, stands whole. Measured, for how wide a word is isn't told by how many letters it has.
 */
function useEm(crossing, ink, word) {
  useLayoutEffect(() => {
    let isHere = true;
    const measure = () => {
      if (!isHere) return;
      const { width } = ink.current.getBoundingClientRect();
      crossing.current.style.setProperty('--em', (width / parseFloat(getComputedStyle(ink.current).fontSize)).toFixed(4));
    };
    measure();
    document.fonts.ready.then(measure);
    return () => {
      isHere = false;
    };
  }, [crossing, ink, word]);
}

/**
 * A very large word that begins on the paper and crosses over into a photograph. It is drawn twice, in one place of one grid: in ink on the paper, and in cream
 * in a window cut to the photograph's edge. Both slide by the same, so the letters change exactly there. It stands in an .across-ground (crossing.css).
 * photo: its name;  crop: { right, left, narrow }: what of it is seen on a laptop, by the side it is on, and on a phone; zoom: so much larger on a laptop, from its upper right;  side: that side
 * as: what the word is: 'p', or 'h1' where it is the page's name;  eager: it is on the first screen
 * wordId: the word's id, where a part is called by it;  wordRef: called with its element, which stays where it is however the letters go
 */
export function Crossing({ word, photo, crop, side, as: Word = 'p', eager = false, wordId, wordRef, className, ...rest }) {
  const crossing = useRef(null);
  const ink = useRef(null);
  const inkRef = useCallback((el) => {
    ink.current = el;
    wordRef?.(el);
  }, [wordRef]);
  useEm(crossing, ink, word);
  return (
    <div className={cx('across-crossing', className)} ref={crossing} style={{ '--pos-wide': crop[side], '--pos-narrow': crop.narrow, '--zoom': crop.zoom }} {...rest}>
      <Word className="across-word across-word--ink" id={wordId} ref={inkRef}>
        <span className="across-word__in">{word}</span>
      </Word>
      <div className="across-window">
        <div className="across-window__photo">
          <Photo photo={photoOf(photo)} sizes="(min-width: 900px) 60vw, 130vw" eager={eager} fetchPriority={eager ? 'high' : undefined} />
        </div>
        <span className="across-word across-word--cream" aria-hidden="true">
          <span className="across-word__in">{word}</span>
        </span>
      </div>
    </div>
  );
}
