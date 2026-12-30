import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useHydrated, useReducedMotion } from '#lib/hooks.js';
import { worldsPainter } from './drawWorlds.js';
import { WORLDS } from './photos.js';
import { onTheWay } from './worldsWay.js';
import './hands-worlds.css';

/** Canvas px to a CSS px: the photographs have no more. */
const SHARPEST = 2;

/** Where a photograph lies, and where it goes into the paper: from here to there at the left, from here to there at the foot. */
function boxOf(img, paper) {
  const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = paper;
  return { left: img.offsetLeft, top: img.offsetTop, width: img.offsetWidth, paper: [x, x + w, y, y + h] };
}

/**
 * Photographs that share a pair of hands: the hands stay, and out of them grows the next world. Each photograph is an <img> that lies where CSS has it
 * (hands-worlds.css and whoever shows this, by data-place), and there it is at rest; on the way between two of them a canvas draws both, with the hands on
 * each other (worldsWay.js, worlds.glsl.js). Where there is no WebGL, and for whoever wants nothing to travel, one comes over the other by its light.
 *
 * places:   [{ place, world }], in order: a place is a photograph's lie in the window, and two may have the same photograph (then one goes nearer, or back)
 * opens:    the first one grows out of its hands as the page comes, by CSS alone
 * ref:      show(from, to, come, near)   two places, and how far from the one to the other, 0 to 1; near: all of it so much nearer, 1.03. Nothing is drawn while nothing changes
 *             lies(place)                  where a place is in the window at rest: { place, at }, which `show` of another one takes as a place, too
 *             ready(place)                 a promise: its photograph is there, and can be drawn at once
 */
export function HandsWorlds({ places, opens = false, eager = false, className, ref, alt = true }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const papers = useRef({});
  const photos = useRef({});
  const now = useRef({ from: places[0].place, to: places[0].place, come: 0 });
  const ask = useRef(() => {});
  const bring = useRef(() => {});
  const isHydrated = useHydrated();
  const isStill = useReducedMotion();
  // The others are fetched once the first is there
  const [hasFirst, setHasFirst] = useState(false);
  // The first one is still growing out of its hands
  const [isOpening, setOpening] = useState(opens);
  const worldOf = Object.fromEntries(places.map(({ place, world }) => [place, world]));

  useImperativeHandle(ref, () => ({
    show(from, to, come, near = 1) {
      now.current = { from, to, come, near };
      if (come > 0 || near !== 1) setOpening(false);
      ask.current();
    },
    lies(place) {
      const { left, top } = root.current.getBoundingClientRect();
      const { left: x, top: y, width, paper } = boxOf(photos.current[place], papers.current[place]);
      return { place, at: { left: x + left, top: y + top, width, paper: paper.map((side, i) => side + (i < 2 ? left : top)) } };
    },
    async ready(place) {
      setHasFirst(true);
      const img = photos.current[place];
      // (React has given it its address by then)
      await new Promise((done) => requestAnimationFrame(done));
      await img.decode().catch(() => {});
      bring.current(place);
    },
  }), []);

  useEffect(() => {
    if (!isHydrated) return undefined;
    const el = root.current;
    const at = canvas.current;
    let painter = null;
    let frame = 0;
    let isSeen = false;
    let isGone = false;
    let boxes = {};

    function measure() {
      boxes = Object.fromEntries(places.map(({ place }) => [place, boxOf(photos.current[place], papers.current[place])]));
      boxes.ground = getComputedStyle(papers.current[places[0].place]).backgroundColor.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255);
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

    /** Whatever is loaded is given to the painter before it is needed, one after another, so that nobody waits for it on the way. */
    let ahead = Promise.resolve();
    const getsReady = () => {
      for (const { place } of places) {
        ahead = ahead.then(async () => {
          const img = photos.current[place];
          const name = worldOf[place];
          if (isGone || isStill || !painter || painter.has(name) || !img?.src || !img.complete || !img.naturalWidth) return;
          const drawnAside = await createImageBitmap(img).catch(() => null);
          if (drawnAside && !isGone && painter && !painter.has(name)) painter.add(name, drawnAside);
          drawnAside?.close();
        });
      }
    };

    const nameOf = (lie) => lie.place ?? lie;

    function byLight({ from, to, come }) {
      delete el.dataset.drawn;
      const [a, b] = [nameOf(from), nameOf(to)];
      for (const { place } of places) photos.current[place].style.opacity = place === b && (come > 0 || a === b) ? (a === b ? 1 : come) : place === a ? 1 : 0;
    }

    function draw() {
      frame = 0;
      if (isGone || !isSeen) return;
      const { from, to, come, near = 1 } = now.current;
      if (isStill || !painter || !has(nameOf(from)) || (come > 0 && !has(nameOf(to)))) return byLight(now.current);
      if (!boxes.room) measure();
      const [w, h] = boxes.room;
      const by = Math.min(devicePixelRatio || 1, SHARPEST);
      const one = (lie, hand) => {
        const name = worldOf[nameOf(lie)];
        const world = WORLDS[name];
        return { name, at: lie.place ? lie.at : boxes[lie], ratio: world.photo.width / world.photo.height, low: world.low ?? 1, hand: world[hand] ?? world.comes };
      };
      // (the same photograph from another place is held by the same hand)
      const isSame = worldOf[nameOf(from)] === worldOf[nameOf(to)];
      const [a, b] = [one(from, isSame ? 'comes' : 'goes'), one(to, 'comes')];
      const way = onTheWay(a, b, come, near);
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
        paper: a.at.paper.map((side, i) => side + (b.at.paper[i] - side) * come),
        ground: boxes.ground,
        by,
      });
      el.dataset.drawn = '';
    }
    ask.current = () => {
      if (!frame && isSeen) frame = requestAnimationFrame(draw);
    };
    bring.current = (place) => {
      isSeen = true;
      painter ??= worldsPainter(at);
      if (painter) has(place);
      getsReady();
    };

    const onLost = (e) => {
      e.preventDefault();
      painter = null;
      ask.current();
    };
    at.addEventListener('webglcontextlost', onLost);
    const loaded = () => {
      ask.current();
      getsReady();
    };
    el.addEventListener('load', loaded, true);
    const seen = new IntersectionObserver(([entry]) => {
      isSeen = entry.isIntersecting;
      if (isSeen) painter ??= worldsPainter(at);
      ask.current();
      if (isSeen) getsReady();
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
      bring.current = () => {};
    };
    // (the places of a page don't change while it is open, but with the campaign, which draws the page anew)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated, isStill]);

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
      {places.map(({ place }) => <i key={place} ref={(el) => { papers.current[place] = el; }} className="hands-worlds__paper" data-place={place} />)}
    </div>
  );
}
