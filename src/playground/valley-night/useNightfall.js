import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { NAMES, styleAt, wayOf } from './hours.js';

/** Into how many steps a way is cut for the browser, which goes evenly from one to the next. */
const STEPS = 72;
/** By night the lamp breathes, slowly, and no two breaths are the same. */
const BREATH = { opacity: [1, 0.94, 0.98, 0.92, 0.97, 0.93, 1], easing: 'ease-in-out' };
const BREATHS = { duration: 17000, iterations: Infinity };

/**
 * Takes the valley through its evening (hours.js). The browser itself moves it (el.animate(), nothing but opacity and translate), so it
 * goes on evenly while the page is busy with a film that begins. At rest nothing moves but the lamp's light.
 *
 * isNight:   where it goes, by itself, whenever that changes
 * at:        or the hour it stands at, led from outside
 * isSoon:    the evening's paintings are fetched as soon as the page has nothing else to do; without it, once they are asked for
 * lasts:     the whole way, ms: a number, or { night, day }
 * onSetOut:  told each time it sets out: { isNight, lasts, turns }; in `turns` ms the words over it are to change their colour. It sets
 *            out once all its paintings are ready to be seen, and if one of them doesn't come it stays as it is
 *
 * Returns { root; put(name): the ref for what changes; first: the hour it is drawn at first; isWanted: the evening's paintings are to
 * be there; isThere: the painting it begins with can be seen }
 */
export function useNightfall({ isNight = false, at, isSoon = false, lasts, onSetOut }) {
  const root = useRef(null);
  const layers = useRef({});
  const put = (name) => (el) => {
    layers.current[name] = el;
  };
  const to = at ?? (isNight ? 1 : 0);
  const isLed = at !== undefined;
  const [first] = useState(to);
  const [isWanted, setWanted] = useState(to > 0);
  if (to > 0 && !isWanted) setWanted(true);
  const [isThere, setThere] = useState(false);

  /** Where it stands; or where it is going, on what way, and what moves it there */
  const now = useRef({ hour: first, way: null, moves: [] });
  const breath = useRef(null);
  const ready = useRef(null);
  const latest = useRef({});
  useEffect(() => {
    latest.current = { lasts, onSetOut };
  });

  const stand = useCallback((hour) => {
    NAMES.forEach((name) => dress(layers.current[name], name, hour));
    now.current.moves.forEach((move) => move.cancel());
    now.current = { hour, way: null, moves: [] };
    if (hour < 1 || prefersReducedMotion()) return;
    breath.current ??= layers.current.lamp.animate(BREATH, BREATHS);
    breath.current.play();
  }, []);

  const go = useCallback((hour) => {
    const { hour: last, way: before, moves: old } = now.current;
    const passed = old[0]?.currentTime ?? 0;
    const from = before ? before.at(passed) : last;
    const way = wayOf({ from, pace: before?.paceAt(passed), to: hour, whole: latest.current.lasts });
    const hours = Array.from({ length: STEPS + 1 }, (_, n) => way.at((n / STEPS) * way.lasts));
    const moves = NAMES.flatMap((name) => {
      const el = layers.current[name];
      const frames = hours.map((h) => calm(styleAt(name, h))).map(({ visibility, ...moving }) => moving);
      dress(el, name, hour);
      if (new Set(frames.map((frame) => JSON.stringify(frame))).size === 1) return [];
      el.style.visibility = 'visible';
      return el.animate(frames, { duration: way.lasts, fill: 'both' });
    });
    old.forEach((move) => move.cancel());
    breath.current?.pause();
    now.current = { hour, way, moves };
    latest.current.onSetOut?.({ isNight: hour > 0, lasts: way.lasts, turns: way.turns });
    // Cancelled, it has set out anew
    Promise.all(moves.map((move) => move.finished)).then(() => stand(hour), () => {});
  }, [stand]);

  useEffect(() => {
    // One that doesn't come keeps nobody waiting for the others
    Promise.allSettled(decoded(root.current)).then(() => setThere(true));
  }, []);

  useEffect(() => {
    let isLeft = false;
    if (isWanted) ready.current ??= Promise.all(decoded(root.current));
    Promise.resolve(ready.current).then(() => {
      if (isLeft) return;
      if (isLed || (!now.current.way && now.current.hour === to)) {
        breath.current?.pause();
        stand(to);
      } else go(to);
    }, () => {});
    return () => {
      isLeft = true;
    };
  }, [to, isLed, isWanted, go, stand]);

  useEffect(() => {
    if (!isSoon) return undefined;
    // Safari doesn't tell when it is idle
    const asked = window.requestIdleCallback ? requestIdleCallback(() => setWanted(true)) : setTimeout(() => setWanted(true), 800);
    return () => (window.cancelIdleCallback ?? clearTimeout)(asked);
  }, [isSoon]);

  useEffect(() => () => {
    now.current.moves.forEach((move) => move.cancel());
    breath.current?.cancel();
    breath.current = null;
  }, []);

  return { root, put, first, isWanted, isThere };
}

const decoded = (el) => [...el.querySelectorAll('img')].map((img) => img.decode());

/** Reduced motion: the light changes, and nothing travels. */
const calm = (style) => (style.translate && prefersReducedMotion() ? { ...style, translate: 'none' } : style);
const dress = (el, name, hour) => el && Object.assign(el.style, calm(styleAt(name, hour)));
