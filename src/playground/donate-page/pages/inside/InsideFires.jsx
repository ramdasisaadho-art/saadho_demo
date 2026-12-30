import { useEffect, useRef, useState } from 'react';
import { Emblem } from '#components/icons/Emblem.jsx';
import { Photo } from '#components/Photo.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { cx } from '#lib/cx.js';
import glow from './cuts/flame-glow.webp?url';
import { FLAME, GLOW } from './cuts/shapes.js';
import { grows, opens } from './camera.js';
import { photo } from './photos.js';
import { useStage } from './useStage.js';
import './inside-fires.css';

const NIGHT = photo('flow-yajna');
/*
  Each fire by its emblem's name (words.fires.five), as it is lived here.
    at      the middle of what is seen of the photograph, in shares of it;  edge: how much at its edges stays outside (one has a painted frame)
    heart   where in it the light of the next one begins
*/
const FIRES = {
  isht: { photo: photo('flow-awakening', '46% 30%'), at: [0.5, 0.42], edge: 0.045, heart: [0.4, 0.5] },
  guru: { photo: photo('garden-satsang', '64% 34%'), at: [0.55, 0.42], heart: [0.485, 0.68] },
  sadhana: { photo: photo('flow-kirtan', '60% 30%'), at: [0.52, 0.42], heart: [0.42, 0.62] },
  sangha: { photo: photo('sangha-elder-greeting', '50% 26%'), at: [0.55, 0.36], heart: [0.57, 0.45] },
  seva: { photo: photo('seva-tree', '62% 50%'), at: [0.62, 0.46] },
};
// The light is whole up to this share of its reach, and from there on goes out softly
const WHOLE = 0.5;

/** Where a photograph lies in the picture [W, H], which it covers without its edge. */
function covers({ width, height }, { at: [cx, cy], edge = 0 }, [W, H]) {
  const k = Math.max(W / width, H / height) / (1 - 2 * edge);
  const [w, h] = [width * k, height * k];
  return { k, w, h, x: Math.min(-edge * w, Math.max(W - w * (1 - edge), W / 2 - cx * w)), y: Math.min(-edge * h, Math.max(H - h * (1 - edge), H / 2 - cy * h)) };
}

const px = (v) => `${v.toFixed(1)}px`;
const polygon = (points) => `polygon(${points.map((p) => p.map(px).join(' ')).join(', ')})`;
const say = (el, values) => Object.entries(values).forEach(([name, value]) => el.style.setProperty(`--${name}`, value));

function laid(layer, view) {
  const [W, H] = view;
  const lie = (key, one, how) => {
    const where = covers(one, how, view);
    say(layer(key), { x: px(where.x), y: px(where.y), wide: px(where.w), high: px(where.h) });
    return where;
  };

  // The fire: its flame opens in its own outline, and the photograph and the glow grow with it by the same number round the same point
  const { k, x, y } = lie('night', NIGHT, { at: [0.46, 1] });
  const middle = [x + FLAME.middle[0] * k, y + FLAME.middle[1] * k];
  const shut = FLAME.shape.map(([a, b]) => [x + a * k, y + b * k]);
  const { k: near, open } = opens(shut, middle, view);
  const [[left, right], [top, bottom]] = [0, 1].map((side) => {
    const all = FLAME.shape.map((p) => p[side]);
    return [Math.min(...all) - GLOW, Math.max(...all) + GLOW];
  });
  const way = { near: near.toFixed(3), grows: grows(1, near) };
  say(layer('night'), { round: middle.map(px).join(' '), ...way });
  say(layer('flame'), { shut: polygon(shut), open: polygon(open), ...way });
  say(layer('glow'), { x: px(x + left * k), y: px(y + top * k), wide: px((right - left) * k), high: px((bottom - top) * k), round: `${px((FLAME.middle[0] - left) * k)} ${px((FLAME.middle[1] - top) * k)}`, ...way });

  // From each to the next: how far the light has to reach from its heart
  let from;
  for (const [key, one] of Object.entries(FIRES)) {
    const where = lie(key, one.photo, one);
    if (from) say(layer(`${key}-light`), { round: from.map(px).join(' '), reach: px(Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([a, b]) => Math.hypot(a - from[0], b - from[1]))) / WHOLE) });
    if (one.heart) from = [where.x + one.heart[0] * where.w, where.y + one.heart[1] * where.h];
  }
}

/** How many of them have come so far. Once lit, a fire stays lit. */
function useLit(track, count) {
  const [lit, setLit] = useState(0);
  useEffect(() => {
    const { current: el } = track;
    const look = () => {
      const { top, height } = el.getBoundingClientRect();
      const stage = el.firstElementChild;
      const gone = (parseFloat(getComputedStyle(stage).top) - top) / (height - stage.offsetHeight);
      setLit((n) => Math.max(n, Math.min(count, Math.floor(gone * (count - 0.4) + 0.75))));
    };
    let watches = false;
    const near = new IntersectionObserver(([{ isIntersecting }]) => {
      if (isIntersecting === watches) return;
      watches = isIntersecting;
      if (watches) addEventListener('scroll', look, { passive: true });
      else removeEventListener('scroll', look);
    });
    near.observe(el);
    return () => {
      near.disconnect();
      removeEventListener('scroll', look);
    };
  }, [track, count]);
  return lit;
}

/**
 * The five fires. By night a fire burns; one goes into its flame, and there is the first of them. From their heart the light goes on to the next, until all five
 * burn; under the picture their emblems are painted as they come. Where nothing goes in, the five stand side by side. words: words.fires
 */
export function InsideFires({ words }) {
  const picture = useStage(laid);
  const track = useRef(null);
  const lit = useLit(track, words.five.length);
  return (
    <section id="fires" className="inside-fires" aria-labelledby={headingId('fires')}>
      <SectionHead id="fires" className="container inside-fires__head" title={words.heading} intro={words.text} />
      <div className="inside-fires__track" ref={track}>
        <div className="inside-fires__stage">
          <div className="inside-fires__picture" ref={picture}>
            <div className="inside-fires__one inside-fires__one--night" data-layer="night"><img src={NIGHT.src} alt={NIGHT.alt} loading="lazy" /></div>
            {words.five.map(({ emblem }, i) => {
              const { photo: one } = FIRES[emblem];
              const whole = <div className="inside-fires__one" data-layer={emblem}><img src={one.src} alt={one.alt} loading="lazy" /></div>;
              return i ? (
                <div key={emblem} className="inside-fires__light" data-layer={`${emblem}-light`} style={{ '--nth': i }}>{whole}</div>
              ) : (
                <div key={emblem} className="inside-fires__flame" data-layer="flame">{whole}</div>
              );
            })}
            <img className="inside-fires__glow" data-layer="glow" src={glow} alt="" loading="lazy" />
          </div>
          <ol className="inside-fires__names">
            {words.five.map(({ name, emblem }, i) => (
              <li key={name} className={cx('inside-fires__name t-body', i < lit && 'is-lit')}>
                <Emblem name={emblem} drawn={i < lit} className="inside-fires__emblem" />
                {name}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <ul className="inside-fires__all">
        {words.five.map(({ name, emblem }) => (
          <li key={name} data-fire={emblem}>
            <figure className="inside-fires__still">
              <div className="inside-fires__photo"><Photo photo={FIRES[emblem].photo} sizes="(min-width: 861px) 40vw, 60vw" /></div>
              <figcaption className="t-heading">{name}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
