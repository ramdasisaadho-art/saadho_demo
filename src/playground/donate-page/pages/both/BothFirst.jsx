import { useEffect, useRef, useState } from 'react';
import { RowDot } from '#components/icons/RowDot.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { BothButtons } from './BothButtons.jsx';
import { SLIDES } from './photos.js';
import { sentences } from './sentences.js';
import '#sections/parts/carousel-controls.css';
import './both-first.css';

/** How far a finger goes across to mean the next, in px, where the row isn't one to swipe by itself. */
const SWIPE = 44;

/**
 * The page's opening: what one can give to, each a photograph with its words. On a phone it is a row the finger itself moves (the browser's own, so that
 * going down always moves the page); on a wide window they lie over one another, and one gives way to the next by light.
 * name: the page's name;  onGift(button, event);  turnRef: to the row of dots under the buttons (the phone's bar comes once that has gone)
 */
export function BothFirst({ words, name, onGift, turnRef }) {
  const { slides } = words;
  const row = useRef(null);
  const [at, setAt] = useState(0);
  const isRow = () => row.current.scrollWidth > row.current.clientWidth + 1;

  // The others are there by the time one asks for them
  useEffect(() => {
    const later = setTimeout(() => slides.forEach(({ key }) => { new Image().src = SLIDES[key].src; }), 1200);
    return () => clearTimeout(later);
  }, [slides]);

  function go(to) {
    const next = (to + slides.length) % slides.length;
    if (!isRow()) setAt(next);
    else row.current.scrollTo({ left: next * row.current.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  const finger = useRef(null);
  const onTouchStart = (e) => void (finger.current = e.touches.length === 1 && !isRow() && [e.touches[0].clientX, e.touches[0].clientY]);
  function onTouchEnd(e) {
    if (!finger.current) return;
    const [x, y] = [e.changedTouches[0].clientX - finger.current[0], e.changedTouches[0].clientY - finger.current[1]];
    if (Math.abs(x) > SWIPE && Math.abs(x) > 1.6 * Math.abs(y)) go(at + (x < 0 ? 1 : -1));
  }

  function onKeyDown(e) {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    go(at + by);
  }

  return (
    <>
      <section className="both-first" data-nav="dark" aria-labelledby="both-name" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="both-first__row no-bar" ref={row} role="group" aria-label={words.label} onScroll={() => isRow() && setAt(Math.round(row.current.scrollLeft / row.current.clientWidth))}>
          {slides.map((slide, i) => {
            const [first, rest] = sentences(slide.line);
            return (
              <article key={slide.key} className={cx('both-first__slide', i === at && 'is-on')} inert={i !== at}>
                <div className="both-first__scene">
                  <Photo photo={SLIDES[slide.key]} eager={i === 0} fetchPriority={i === 0 ? 'high' : undefined} sizes="(min-width: 861px) 56vw, 120vw" />
                </div>
                <div className="container both-first__words">
                  <h2 className="both-first__title t-display">{slide.title}</h2>
                  <p className="both-first__line t-lede">
                    {first}
                    {rest && <span className="both-first__wide"> {rest}</span>}
                  </p>
                  {slide.facts && <Facts facts={slide.facts} className="both-first__facts both-first__wide t-statement-xs" />}
                  {slide.last && <p className="both-first__last both-first__wide t-body-s">{slide.last}</p>}
                  <BothButtons buttons={slide.buttons} onGift={onGift} />
                </div>
              </article>
            );
          })}
        </div>
        <div className="container both-first__name">
          <h1 className="t-heading" id="both-name">{name}</h1>
        </div>
        <div className="container both-first__turn" ref={turnRef} onKeyDown={onKeyDown}>
          <div className="carousel-controls__dots">
            {slides.map((slide, i) => (
              <button key={slide.key} type="button" className="carousel-controls__dot" aria-label={slide.title} aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}>
                <RowDot active={i === at} />
              </button>
            ))}
          </div>
          <SwipeButton label={words.hint} onClick={() => go(at + 1)} />
        </div>
      </section>
      <div className="container both-more">
        {/* What has no room on a phone's photograph */}
        <div className="both-more__of">
          {slides.map((slide, i) => {
            const rest = sentences(slide.line)[1];
            const more = slide.buttons.find((button) => button.to);
            return (
              <div key={slide.key} className={cx('both-more__one', i === at && 'is-on')} inert={i !== at}>
                {slide.facts && <Facts facts={slide.facts} className="t-statement-s" />}
                {slide.last && <p className="t-body-s">{slide.last}</p>}
                {rest && <p className="t-body-s">{rest}</p>}
                {more && <MoreLink className="both-more__link" label={more.label} href={more.to} />}
              </div>
            );
          })}
        </div>
        <p className="both-more__note t-meta">{words.note}</p>
      </div>
    </>
  );
}
