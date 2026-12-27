import { useEffect, useRef } from 'react';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import evening from './evening.webp?url';
import { SAYS } from './talks.js';
import { AtFoot } from './UnderFilm.jsx';
import './valley.css';

/** A band of the theater's own painting, its lamp lit: what one goes into, seen before one is there. */
const Band = ({ enter, way, talk, says, className }) => (
  <button type="button" ref={way} data-strip className={cx('evening-band t-body-s', className)} style={{ '--evening': `url("${evening}")` }} onClick={enter}>
    <span>{says}</span>
    <span className="visually-hidden">: {talk.title}</span>
  </button>
);

/** At the still's foot it comes up as one is near; where nothing hovers, on the card in the middle of the screen, once the page lies still. */
function AtStill(given) {
  const own = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: none)').matches) return undefined;
    const card = own.current.closest('.face');
    let isMiddle = false;
    let timer;
    const tell = () => {
      clearTimeout(timer);
      if (!isMiddle) card.removeAttribute('data-near');
      else timer = setTimeout(() => card.setAttribute('data-near', ''), 260);
    };
    const watch = new IntersectionObserver(([{ isIntersecting }]) => {
      isMiddle = isIntersecting;
      tell();
    }, { rootMargin: '-45% 0px -54.9% 0px' });
    watch.observe(card);
    return () => {
      clearTimeout(timer);
      watch.disconnect();
    };
  }, []);
  return (
    <div className={cx('evening-still', given.isLead && 'evening-still--stays')} ref={own}>
      <Band {...given} says={SAYS.watch} />
      {/* The still's own play sign, over the band: it never moves away from the hand that goes to it */}
      <button type="button" className="film__play evening-still__play" onClick={given.here} tabIndex={-1} aria-hidden="true">
        <span className="film__sign">
          <PlayIcon />
        </span>
      </button>
    </div>
  );
}

const UnderVideo = (given) => <Band {...given} says={SAYS.goOn} className="evening-band--under" />;

export const valley = { name: 'valley', near: '.evening-band', opens: 'strip', begins: 0.74, On: AtStill, Under: UnderVideo, Foot: AtFoot };
