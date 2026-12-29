import { useCallback, useLayoutEffect, useRef } from 'react';
import { RowDot } from '#components/icons/RowDot.jsx';
import { cx } from '#lib/cx.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { PICTURES } from './pictures.js';
import { useWarmHand } from './useWarmHand.js';
import { WarmButtons } from './WarmButtons.jsx';
import { WarmPicture } from './WarmPicture.jsx';
import '#sections/parts/carousel-controls.css';
import './warm-first.css';

/** From the giver's hand to the red hood. */
const FIRST = { ms: 5800, after: 400 };

/** The first sentence of a text, and all that follows it. */
const sentences = (text) => text.match(/^(.*?[.!?])(?:\s+(.*))?$/s).slice(1);

/**
 * The first screen: a photograph in winter light, and warmth goes from the hand that gives through what it gives. The words stand there from the first
 * paint. A finger warms what it touches; a flick, the dots and "Swipe" bring what else one can give to, each with its photograph and its own warmth.
 *
 * words: words.hero;  name: the page's;  slide: the one on show;  onSlide(index);  warmth: createWarmth's
 * onGift(button, event);  buttonRef: to the first button (the phone's bar comes once that has gone)
 * onPaper: the photograph is a wash on paper, and the words are dark
 */
export function WarmFirst({ words, name, slide, onSlide, warmth, onGift, buttonRef, onPaper = false }) {
  const { slides } = words;
  const area = useRef(null);
  const picture = useRef(null);
  const at = slides.indexOf(slide);
  const go = useCallback((to) => onSlide((to + slides.length) % slides.length), [onSlide, slides]);
  const flick = useCallback((by) => slides.length > 1 && go(at + by), [go, at, slides]);
  useWarmHand(area, picture, warmth.of(slide.key), flick);

  // The page's name stands on the words of the slide, and glides to where the next one's begin
  const title = useRef(null);
  const stood = useRef(null);
  useLayoutEffect(() => {
    const now = title.current.offsetTop + title.current.offsetParent.offsetTop;
    const by = stood.current === null ? 0 : stood.current - now;
    stood.current = now;
    if (by && !prefersReducedMotion()) title.current.animate({ translate: [`0 ${by}px`, '0 0'] }, { duration: ms('--dur-slow'), easing: token('--ease-calm') });
  }, [slide]);
  const [before, after] = name.split(/(?<=:) /);

  const begin = (key) => {
    const warm = warmth.of(key);
    if (warm.has('first')) return;
    const { goes = { first: FIRST } } = PICTURES[key];
    for (const [name, how] of Object.entries(goes)) warm.go(name, prefersReducedMotion() ? { to: how.to } : how);
  };

  function onKeyDown(e) {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    go(at + by);
  }

  return (
    <section className={cx('warm-first', onPaper && 'warm-first--paper')} data-nav={onPaper ? undefined : 'dark'} aria-labelledby="warm-name" ref={area}>
      <WarmPicture ref={picture} show={slide.key} keys={slides.map(({ key }) => key)} warmth={warmth} onReady={begin} onPaper={onPaper} mist={onPaper ? 0 : undefined} eager ahead />
      <div className="warm-first__shade" />
      <div className="container warm-first__in">
        <h1 className="warm-first__name t-title" id="warm-name" ref={title}>{before} <span className="warm-first__name-rest">{after}</span></h1>
        <div className="warm-first__slides" role="group" aria-label={words.label}>
          {slides.map((one) => {
            const [first, rest] = sentences(one.line);
            const isOn = one === slide;
            return (
              <div key={one.key} className={cx('warm-first__slide', isOn && 'is-on')} inert={!isOn}>
                <h2 className="warm-first__title t-statement-m">{one.title}</h2>
                <p className="warm-first__line t-body-s">
                  {first}
                  {rest && <span className="warm-first__wide"> {rest}</span>}
                </p>
                {one.facts && <Facts facts={one.facts} whole className="warm-first__facts warm-first__wide t-statement-xs" />}
                <div ref={isOn ? buttonRef : undefined}><WarmButtons buttons={one.buttons} onGift={onGift} /></div>
              </div>
            );
          })}
        </div>
        <p className="warm-first__note t-meta">{words.note}</p>
        {slides.length > 1 && <div className="warm-first__turn" onKeyDown={onKeyDown}>
          <div className="carousel-controls__dots">
            {slides.map((one, i) => (
              <button key={one.key} type="button" className="carousel-controls__dot" aria-label={one.title} aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}>
                <RowDot active={i === at} />
              </button>
            ))}
          </div>
          <SwipeButton label={words.hint} onClick={() => go(at + 1)} />
        </div>}
      </div>
    </section>
  );
}
