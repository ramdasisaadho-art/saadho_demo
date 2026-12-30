import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { worldsPainter } from './drawWorlds.js';
import { WORLDS } from './photos.js';
import { onTheWay } from './worldsWay.js';
import './hands-worlds.css';

/** Canvas px to a CSS px: the photographs have no more. */
const SHARPEST = 2;

/**
 * Photographs that share a pair of hands: the hands stay, and out of them grows the next world. Each photograph is an <img> that lies where CSS has it
 * (hands-worlds.css and whoever shows this, by data-place), and there it is at rest; on the way between two of them a canvas draws both, with the hands on
 * each other (worldsWay.js, worlds.glsl.js). Where there is no WebGL one comes over the other by its light.
 *
 * places:   [{ place, world }], in order: a place is a photograph's lie in the window, and two may have the same photograph (then one goes nearer, or back)
 * opens:    the first one grows out of its hands as the page comes, by CSS alone
 * ref:      { show(from, to, come) }: two places by name, and how far from the one to the other, 0 to 1. Nothing is drawn while nothing changes
 */
export function HandsWorlds({ places, opens = false, eager = false, className, ref, alt = true }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const paper = useRef(null);
  const photos = useRef({});
  const now = useRef({ from: places[0].place, to: places[0].place, come: 0 });
  const ask = useRef(() => {});
  const isHydrated = useHydrated();
  // The others are fetched once the first is there
  const [hasFirst, setHasFirst] = useState(false);
  // The first one is still growing out of its hands
  const [isOpening, setOpening] = useState(opens);
  const worldOf = Object.fromEntries(places.map(({ place, world }) => [place, world]));

  useImperativeHandle(ref, () => ({
    show(from, to, come) {
      now.current = { from, to, come };
      if (come > 0) setOpening(false);
      ask.current();
    },
  }), []);

  useEffect(() => {
    if (!isHydrated) return undefined;
    const el = root.current;
    let painter = null;
    let frame = 0;
    let isSeen = false;
    let isGone = false;
    let boxes = {};

    function measure() {
      boxes = {};
      for (const { place } of places) {
        const img = photos.current[place];
        boxes[place] = { left: img.offsetLeft, top: img.offsetTop, width: img.offsetWidth };
      }
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = paper.current;
      boxes.paper = [x, x + w, y, y + h];
      boxes.ground = getComputedStyle(paper.current).backgroundColor.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255);
      boxes.room = [el.offsetWidth, el.offsetHeight];
    }

    /** Whether the painter has this photograph; if it is loaded it is given it. */
    function has(place) {
      const img = photos.current[place];
      const name = worldOf[place];
      if (painter.has(name)) return true;
      if (!img.src || !img.complete || !img.naturalWidth) return false;
      painter.add(name, img);
      return true;
    }

    function byLight({ from, to, come }) {
      delete el.dataset.drawn;
      for (const { place } of places) photos.current[place].style.opacity = place === to && come > 0 ? come : place === from ? 1 : 0;
    }

    function draw() {
      frame = 0;
      if (isGone || !isSeen) return;
      const { from, to, come } = now.current;
      if (!painter || !has(from) || (come > 0 && !has(to))) return byLight(now.current);
      if (!boxes.room) measure();
      const [w, h] = boxes.room;
      const by = Math.min(devicePixelRatio || 1, SHARPEST);
      const one = (place, hand) => {
        const world = WORLDS[worldOf[place]];
        return { name: worldOf[place], at: boxes[place], ratio: world.photo.width / world.photo.height, low: world.low ?? 1, hand: world[hand] ?? world.comes };
      };
      const [a, b] = [one(from, 'goes'), one(to, 'comes')];
      const way = onTheWay(a, b, come);
      const [c, d] = [way.hand.c, way.hand.d];
      const far = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - c[0], y - c[1])));
      painter.size(Math.round(w * by), Math.round(h * by));
      painter.draw({
        from: { ...a, at: way.from },
        to: { ...b, at: way.to },
        // The same photograph from another place: only the camera moves
        come: a.name === b.name ? Math.min(1, come * 1e6) : come,
        hand: [c[0] - d[0] * 0.55, c[1] - d[1] * 0.55, c[0] + d[0] * 0.45, c[1] + d[1] * 0.45],
        far,
        paper: boxes.paper,
        ground: boxes.ground,
        by,
      });
      el.dataset.drawn = '';
    }
    ask.current = () => {
      if (!frame && isSeen) frame = requestAnimationFrame(draw);
    };

    const onLost = (e) => {
      e.preventDefault();
      painter = null;
      ask.current();
    };
    const at = canvas.current;
    at.addEventListener('webglcontextlost', onLost);
    const loaded = () => ask.current();
    el.addEventListener('load', loaded, true);
    const seen = new IntersectionObserver(([entry]) => {
      isSeen = entry.isIntersecting;
      if (isSeen) painter ??= worldsPainter(at);
      ask.current();
    }, { rootMargin: '80px 0px' });
    seen.observe(el);
    const sized = new ResizeObserver(() => {
      boxes = {};
      ask.current();
    });
    sized.observe(el);
    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      el.removeEventListener('load', loaded, true);
      at.removeEventListener('webglcontextlost', onLost);
      ask.current = () => {};
    };
    // (the places of a page don't change while it is open, but with the campaign, which draws the page anew)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated]);

  return (
    <div ref={root} className={cx('hands-worlds', className)} data-opening={isOpening || undefined} onAnimationEnd={() => setOpening(false)}>
      <div className="hands-worlds__photos">
        {places.map(({ place, world }, i) => {
          const { photo, low } = WORLDS[world];
          return (
            <img
              key={place}
              ref={(img) => { photos.current[place] = img; }}
              className="hands-worlds__photo"
              data-place={place}
              src={i === 0 || hasFirst ? photo.src : undefined}
              alt={i === 0 && alt ? photo.alt : ''}
              width={photo.width}
              height={photo.height}
              style={{ '--ratio': photo.width / photo.height, clipPath: low && `inset(0 0 ${100 * (1 - low)}% 0)` }}
              onLoad={i === 0 ? () => setHasFirst(true) : undefined}
              fetchPriority={eager && i === 0 ? 'high' : undefined}
              decoding="async"
            />
          );
        })}
      </div>
      <canvas ref={canvas} className="hands-worlds__canvas" aria-hidden="true" />
      <div ref={paper} className="hands-worlds__paper" />
    </div>
  );
}
