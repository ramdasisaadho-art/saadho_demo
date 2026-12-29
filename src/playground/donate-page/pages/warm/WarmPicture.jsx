import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useHydrated, useReducedMotion } from '#lib/hooks.js';
import { warmPainter } from './drawWarmth.js';
import { PICTURES } from './pictures.js';
import './warm-picture.css';

/** Canvas px to a CSS px: nobody sees more on a phone, and a photograph of 930 px has no more. */
const SHARPEST = 1.5;
/** From one photograph to the next. */
const TURNS_MS = 1100;
/** The next one is fetched only when this one has come. */
const AHEAD_AFTER_MS = 1600;
/** At rest the air is drawn at half the pace: it is slow. */
const REST_MS = 30;
/** One breath and the pause after it; and how much of it one sees. */
const BREATH_MS = 5200;
const BREATH_SEEN = 0.52;

const images = new Map();
/** A picture by its address, loaded and ready to be drawn; each once. */
function loaded(src) {
  if (!images.has(src)) {
    const image = Object.assign(new Image(), { decoding: 'async', src });
    images.set(src, image.decode().then(() => image));
  }
  return images.get(src);
}

/** Where somebody's breath is now, and how much there is of it: four numbers for each of two (warmth.glsl.js). */
function breathsOf(breaths, now, warm) {
  const all = new Float32Array(8);
  breaths.forEach(([x, y], i) => {
    const t = ((now + i * BREATH_MS * 0.56) % BREATH_MS) / BREATH_MS / BREATH_SEEN;
    if (t >= 1) return;
    const out = 1 - (1 - t) ** 2;
    all.set([x - 0.012 - 0.065 * out, y + 0.012 - 0.03 * out * out, 0.02 + 0.075 * out, 1.15 * Math.sin(Math.PI * Math.sqrt(t)) ** 1.5 * (1 - 0.75 * warm[i])], i * 4);
  });
  return all;
}

/**
 * A photograph in cold light that warmth goes through (warmth.js says how far it is). Under the canvas lies the photograph itself, cold, which is all there
 * is before script comes; where there is no WebGL it stands there in its own colours.
 *
 * show:     the photograph's key (pictures.js); another one comes over it by its light
 * keys:     all that may come: each has its <img>, which says by CSS where it lies (.warm-picture__photo[data-key])
 * ahead:    the one after it is fetched as well, once this one is there
 * warmth:   the page's (createWarmth)
 * mist:     how much drifts in the air, 0 to 1
 * onReady(key)   it is drawn for the first time, in sight: the moment for its warmth to begin
 * onPaper:  it is no winter but a pale wash on the paper it lies on, and colour comes into it
 * ref:      { place(x, y): where a point of the screen is in the photograph on show, [across, down, a CSS px in parts of it] }
 */
export function WarmPicture({ show, keys = [show], warmth, mist = 0.8, eager = false, ahead = false, className, onReady, ref, alt = true, onPaper = false }) {
  const canvas = useRef(null);
  const photos = useRef({});
  const wake = useRef(() => {});
  const isHydrated = useHydrated();
  const isStill = useReducedMotion();
  // 'cold' until it is drawn, then 'drawn'; 'plain' where it can't be
  const [state, setState] = useState('cold');
  const ready = useEffectEvent((key) => onReady?.(key));
  const now = useRef({ show, mist });

  useImperativeHandle(ref, () => ({
    place(x, y) {
      const at = photos.current[now.current.show].getBoundingClientRect();
      return [(x - at.left) / at.width, (y - at.top) / at.height, 1 / at.width];
    },
    wake: () => wake.current(),
  }), []);

  useEffect(() => {
    now.current = { show, mist };
    wake.current();
  }, [show, mist]);

  useEffect(() => {
    if (!isHydrated) return undefined;
    const el = canvas.current;
    let painter = null;
    let frame = 0;
    let isSeen = false;
    let isGone = false;
    let last = 0;
    let clock = 0;
    let shown = null;
    const isDrawn = new Set();
    // Those on show: the last one comes, over the one before
    let layers = [];

    const fail = () => {
      painter = null;
      cancelAnimationFrame(frame);
      if (!isGone) setState('plain');
    };

    async function bring(key) {
      if (painter.has(key)) return;
      const { photo, map } = PICTURES[key];
      try {
        const [image, way] = await Promise.all([loaded(photo.src), loaded(map)]);
        if (isGone || !painter) return;
        if (!painter.has(key)) painter.add(key, image, way);
        warmth.of(key).canBeTouched(image);
        ask();
      } catch {
        fail();
      }
    }

    function size() {
      const { clientWidth: w, clientHeight: h } = el;
      const sharp = Math.min(devicePixelRatio || 1, SHARPEST);
      painter.size(Math.max(1, Math.round(w * sharp)), Math.max(1, Math.round(h * sharp)));
      return painter.gl.canvas.width / Math.max(1, w);
    }

    function draw(time) {
      frame = 0;
      if (!painter || !isSeen || document.hidden) return;
      const key = now.current.show;
      if (!painter.has(key)) return;
      const isNew = layers.at(-1)?.key !== key;
      if (isNew) {
        layers = [...layers.filter((layer) => layer.key !== key).slice(-1), { key, at: time }];
        shown = key;
        if (ahead) setTimeout(() => !isGone && painter && bring(keys[(keys.indexOf(key) + 1) % keys.length]), AHEAD_AFTER_MS);
      }
      const busy = layers.length > 1 || layers.some((layer) => warmth.of(layer.key).isGoing(time) || warmth.of(layer.key).field?.isWarm);
      if (!isStill && !busy && !isNew && time - last < REST_MS) return ask();
      clock += Math.min(100, last ? time - last : 0) / 1000;
      last = time;
      const by = size();
      const home = el.getBoundingClientRect();
      const paper = onPaper ? [...getComputedStyle(el.parentElement).backgroundColor.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255), 1] : undefined;
      const scenes = layers.map(({ key: one, at }, i) => {
        const picture = warmth.of(one);
        const box = photos.current[one].getBoundingClientRect();
        const css = getComputedStyle(photos.current[one]);
        const fade = ['left', 'right', 'top', 'bottom'].map((side) => parseFloat(css.getPropertyValue(`--fade-${side}`)) || 0);
        const gone = picture.gone(time);
        picture.field?.step(time);
        // At rest it breathes, by a hundredth
        if (!isStill && gone[0] === 1 && gone[2] < 1) gone[0] += 0.016 * Math.sin(time / 1100);
        const come = i === 0 ? 1 : Math.min(1, (time - at) / (isStill ? 1 : TURNS_MS));
        return {
          key: one,
          box: [(box.left - home.left) * by, (box.top - home.top) * by, box.width * by, box.height * by],
          fade,
          gone,
          breath: breathsOf(isStill ? [] : PICTURES[one].breaths, clock * 1000, [gone[1], gone[0]]),
          clock,
          mist: now.current.mist * (1 - 0.55 * gone[2]),
          show: come * come * (3 - 2 * come),
          bright: 1 + (PICTURES[one].level - 1) * gone[2],
          paper,
          finger: picture.field?.field,
        };
      });
      painter.draw(scenes);
      if (scenes.at(-1).show === 1) layers = layers.slice(-1);
      if (!isDrawn.has(shown)) {
        isDrawn.add(shown);
        setState('drawn');
        ready(shown);
      }
      if (!isStill || layers.length > 1 || layers.some((layer) => warmth.of(layer.key).isGoing(time) || warmth.of(layer.key).field?.isWarm)) ask();
    }
    const ask = () => {
      if (!frame && painter && isSeen && !document.hidden) frame = requestAnimationFrame(draw);
    };
    wake.current = () => {
      if (painter && !painter.has(now.current.show)) bring(now.current.show);
      ask();
    };

    const onLost = (e) => {
      e.preventDefault();
      fail();
    };
    el.addEventListener('webglcontextlost', onLost);
    document.addEventListener('visibilitychange', ask);
    const seen = new IntersectionObserver(([entry]) => {
      isSeen = entry.isIntersecting;
      last = 0;
      if (isSeen && !painter && !isGone) {
        painter = warmPainter(el);
        if (!painter) return fail();
        bring(now.current.show);
      }
      ask();
    }, { rootMargin: '120px 0px' });
    seen.observe(el);
    const sized = new ResizeObserver(ask);
    sized.observe(el);
    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      el.removeEventListener('webglcontextlost', onLost);
      document.removeEventListener('visibilitychange', ask);
      wake.current = () => {};
    };
    // (the keys of a page don't change while it is open, but with the campaign, which draws the page anew)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated, isStill, warmth, onPaper]);

  return (
    <div className={cx('warm-picture', className)} data-state={state} data-paper={onPaper || undefined}>
      {keys.map((key) => {
        const { photo, cold } = PICTURES[key];
        const isOn = key === show;
        const { src } = state === 'plain' || !cold ? photo : cold;
        // (one that isn't on show, and has no cold picture, only holds the place: it is drawn by the canvas)
        return (
          <img
            key={key}
            ref={(img) => { photos.current[key] = img; }}
            className={cx('warm-picture__photo', isOn && 'is-on', !cold && 'is-plain-cold')}
            data-key={key}
            src={isOn || state === 'plain' ? src : undefined}
            alt={isOn && alt ? photo.alt : ''}
            width={photo.width}
            height={photo.height}
            style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
            fetchPriority={eager && isOn ? 'high' : undefined}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
        );
      })}
      <canvas ref={canvas} className="warm-picture__canvas" aria-hidden="true" />
    </div>
  );
}
