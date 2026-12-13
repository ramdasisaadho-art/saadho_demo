import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { ArrowIcon } from '../../components/icons/BrushIcons.jsx';
import { Photo } from '../../components/Photo.jsx';
import { SatsangStrip } from '../../components/satsang/SatsangStrip.jsx';
import { cx } from '../../lib/cx.js';
import { prefersReducedMotion } from '../../lib/motion.js';
import './hero.css';

/**
 * The opening: one full screen, the photo edge to edge under a dark fade at the top (so
 * the header reads) and at the foot. The title comes into focus word by word on the left,
 * then the lede, the calls, and the next Satsang's facts along the bottom. The section is
 * `data-nav="dark"`, so the header and bottom bar turn light over it. Join and Ask open
 * their panels from the buttons (`panels`); while one is open the words dissolve.
 */
export function Hero({ content: hero, next, following, status, now, panels }) {
  const titleRef = useRef(null);
  const waiting = useSceneWait(hero.photo?.src, titleRef);
  const words = hero.title.split(' ');
  // A dash stays with the word before it, never starting a line
  const lede = hero.lede.replaceAll('—', '\u2060—');
  return (
    <section className={cx('hero', waiting && 'is-waiting')} aria-labelledby="hero-title" data-unfold-scene={panels.active} data-nav="dark">
      {/* The wrapper drifts with scroll (CSS); the photo inside does its slow settle on load */}
      <div className="hero__media" style={{ '--pos': hero.photo?.position, '--pos-narrow': hero.photo?.positionNarrow }}>
        {/* Photo sets its position inline, so it reads the one hero.css picked for this layout */}
        <Photo photo={hero.photo} className="hero__img" style={{ objectPosition: 'var(--pos-now)' }} eager />
      </div>
      <div className="hero__shade" aria-hidden="true" />

      <div className="container hero__content">
        <div className="hero__copy" ref={panels.column}>
          {/* Each word fades on its own as it passes under the header, so a second line
              stays whole while it can still be read */}
          <h1 id="hero-title" ref={titleRef} className="hero__title t-display">
            {words.map((w, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                <span className="hero__word">
                  <span className="hero__dissolve" data-unfold-fade>
                    <span className="hero__focus" style={{ '--i': i }}>
                      {w}
                    </span>
                  </span>
                </span>
              </Fragment>
            ))}
          </h1>
          <p className="hero__lede t-lede">
            <span className="hero__dissolve" data-unfold-fade>
              <span className="hero__arrive">{lede}</span>
            </span>
          </p>
          {/* Arriving and scrolling away are separate layers: each call arrives on its own
              (.hero__call), the row fades under the header as a whole (.hero__out) */}
          <div className="hero__ctas">
            <span className="hero__dissolve" data-unfold-fade>
              <span className="hero__call" style={{ '--i': 0 }}>
                <Button
                  {...panels.joinTrigger}
                  iconAfter={<ArrowIcon />}
                >
                  {status === 'upcoming' ? hero.join : hero.joinLive}
                </Button>
              </span>
            </span>
            <span className="hero__dissolve" data-unfold-fade>
              <span className="hero__call" style={{ '--i': 1 }}>
                <Button variant="text" {...panels.askTrigger}>
                  {hero.ask}
                </Button>
              </span>
            </span>
          </div>
        </div>

        <div className="hero__strip">
          <div data-unfold-fade>
            <SatsangStrip session={next} following={following} status={status} now={now} arrive />
          </div>
        </div>
      </div>
    </section>
  );
}

// The longest the opening holds its first frame (the bare photo) for its photo and the title's
// face, so a slow connection still sees the words in good time
const SCENE_WAIT_MS = 1000;

/**
 * Whether the opening is still holding its first frame. Its parts arrive in a set order
 * (hero.css); if the photo or the title's font came in late, the words would arrive on an
 * empty scene and the photo pop in after them. So it waits, briefly, until both can be
 * shown. Decided before the first paint, and only when there is motion to hold: without
 * script, or with reduced motion, nothing waits.
 */
function useSceneWait(src, titleRef) {
  const [waiting, setWaiting] = useState(false);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    let on = true;
    const go = () => on && setWaiting(false);
    const photo = src ? Object.assign(new Image(), { src }).decode().catch(() => {}) : null;
    const face = titleFace(titleRef.current);
    setWaiting(true);
    Promise.all([photo, face]).then(go);
    const cap = setTimeout(go, SCENE_WAIT_MS);
    return () => {
      on = false;
      clearTimeout(cap);
    };
  }, [src, titleRef]);
  return waiting;
}

// The title's own face, loaded: read from its style, so the typeface stays the CSS's choice
// (the computed `font` shorthand is often empty, so it is put together from its parts)
function titleFace(title) {
  if (!title || !document.fonts) return null;
  const s = getComputedStyle(title);
  const font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  return document.fonts.load(font, title.textContent).catch(() => {});
}
