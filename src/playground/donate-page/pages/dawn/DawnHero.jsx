import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { cx } from '#lib/cx.js';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { DawnArc } from './DawnArc.jsx';
import { DawnButtons } from './DawnButtons.jsx';
import { photoOf } from './photos.js';
import { useArc } from './useArc.js';
import './dawn-hero.css';

const SUNS = {
  winter: photoOf('seva-shawl-round', '50% 50%'),
  annadanam: photoOf('seva-meal', '50% 72%', { by: 1.27, at: '4% 80%' }),
  ashram: photoOf('ashram-hall', '66% 55%'),
  monthly: photoOf('seva-tree', '60% 45%'),
};
const SKY = photoOf('dawn-clouds');

/**
 * First light: a pale painted sky, and what one can give to as suns on an arc, each with its words and its button under it. All words are there from the
 * start and share one height, so nothing below moves as one goes on; they change by light. Nothing moves by itself.
 */
export function DawnHero({ heading, label, hint, note, slides, onGift, wordsRef }) {
  const arc = useArc(slides.length);
  const onKeyDown = (e) => {
    const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    // The button that had the focus goes with its slide
    if (wordsRef.current.contains(e.target)) arc.stage.current.focus({ preventScroll: true });
    arc.step(dir);
  };
  return (
    <section className="dawn-hero" aria-labelledby="dawn-hero-title" onKeyDown={onKeyDown} {...arc.hold}>
      <h1 className="visually-hidden" id="dawn-hero-title">{heading}</h1>
      <img className="dawn-hero__sky" src={SKY.src} alt="" decoding="async" draggable={false} />
      <DawnArc arc={arc} photos={slides.map(({ key }) => SUNS[key])} label={label} />
      <div className="container">
        <div className="dawn-hero__slides" ref={wordsRef} aria-live="polite">
          {slides.map(({ key, title, line, last, facts, buttons }, i) => (
            <div key={key} className={cx('dawn-hero__slide', i === arc.front && 'is-front')} inert={i !== arc.front}>
              <h2 className="dawn-hero__title t-display">{title}</h2>
              <p className="dawn-hero__line t-lede">{line}{last && ` ${last}`}</p>
              {facts && <Facts facts={facts} className="dawn-hero__facts t-statement-xs" />}
              <DawnButtons buttons={buttons} onGift={onGift} className="dawn-hero__buttons" />
            </div>
          ))}
        </div>
        {slides.length > 1 && (
          <div className="dawn-hero__row">
            <CarouselControls className="dawn-hero__controls" labels={slides.map(({ title }) => title)} isOn={(i) => i === arc.front} onStep={arc.step} onGo={arc.goTo} />
            <SwipeButton label={hint} onClick={() => arc.step(1)} />
          </div>
        )}
        <p className="dawn-hero__note t-body-s">{note}</p>
      </div>
    </section>
  );
}
