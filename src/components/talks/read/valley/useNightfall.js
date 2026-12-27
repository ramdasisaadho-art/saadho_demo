import { useCallback, useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '#lib/hooks.js';
import { DARK, EVENINGS, lightAt, wayOf } from './hours.js';

/** Into how many steps a way is cut for the browser, which goes evenly from one to the next: finer at first, where its pace changes most. */
const STEPS = 72;
const CUTS = Array.from({ length: STEPS + 1 }, (_, n) => (n / STEPS) ** 1.5);
/** By night the lamp breathes, slowly, and no two breaths are the same. */
const BREATH = { opacity: [1, 0.94, 0.98, 0.92, 0.97, 0.93, 1], easing: 'ease-in-out' };
const BREATHS = { duration: 17000, iterations: Infinity };
/** What is read over it begins to change its colour so long before the light is another, ms: then it is halfway as it is. */
const AHEAD = 75;
/** So often the ground's colour is told while it changes, ms: no step of it is seen. */
const TELLS = 60;
/** Reduced motion: from day to night, or back, ms; and the hour at which what is read over it turns from ink to cream. */
const STILL = { lasts: 1400, turns: 0.35 };

/**
 * Takes the valley through its evening (hours.js). The browser itself moves it (el.animate(), nothing but opacity and translate), so it
 * goes on evenly while the page is busy with a film that begins. At rest nothing moves but the lamp's light.
 *
 * isNight:   where it goes, by itself, whenever that changes. It sets out as soon as the first of the evening's paintings can be seen, and on
 *            a slow line waits on its way for the next
 * at:        or the hour it stands at, led from outside
 * isWhole:   through all the hours there are paintings of, for a hand that leads it. Else through those one has time to see (EVENINGS)
 * isSoon:    the evening's paintings are fetched ahead, once the day's is there and the page has nothing else to do. Without it they come as
 *            they are asked for, and by day they are let go
 * lasts:     the whole way, ms, if not as hours.js has it
 * onLight:   (light) => void: what is read over it is to change its colour; one of hours.js' MOMENTS (sheet/skies.css)
 * onGround:  (colour) => void, a few times a second while the ground changes, for what lies outside the page
 *
 * Returns { hours: the evening it is, one of EVENINGS; root; put(name): the ref for what changes; first: the hour it is drawn at first;
 * isWanted: the evening's paintings are to be there; isThere: the painting it begins with can be seen; isDark: the lamp, the moon and the
 * stars are to come (valley-night.css) }
 */
export function useNightfall({ isNight = false, at, isWhole = false, isSoon = false, lasts, onLight, onGround }) {
  const isStill = useMediaQuery('(prefers-reduced-motion: reduce)');
  const hours = EVENINGS[isWhole ? 'whole' : isStill ? 'still' : 'quick'];
  const root = useRef(null);
  const layers = useRef({});
  const put = (name) => (el) => {
    layers.current[name] = el;
  };
  const to = at ?? (isNight ? 1 : 0);
  const isLed = at !== undefined;
  const [first] = useState(to);
  const [isThere, setThere] = useState(false);
  const [isDay, setDay] = useState(!to);
  const [isFetched, setFetched] = useState(false);
  const [isDark, setDark] = useState(to >= DARK);
  // The day's come first, also for who presses play at once: else, on a slow line, there is no valley for long
  const isWanted = (to > 0 && (isLed || isThere)) || !isDay || isFetched;

  /** Where it stands; or where it is going, on what way, and what moves it there */
  const now = useRef({ hour: first, way: null, moves: [] });
  const breath = useRef(null);
  /** All the evening's paintings can be seen */
  const whole = useRef(null);
  const latest = useRef({});
  useEffect(() => {
    latest.current = { lasts, onLight, onGround };
  });
  /** Once the paintings of these moments can be seen; never, if one of them doesn't come: it stays as it is. */
  const seen = useCallback((moments) => Promise.all(moments.flatMap((moment) => decoded(root.current, moment))).catch(() => new Promise(() => {})), []);

  const stand = useCallback((hour) => {
    hours.names.forEach((name) => dress(layers.current[name], hours.styleAt(name, hour)));
    now.current.moves.forEach((move) => move.cancel());
    now.current = { hour, way: null, moves: [] };
    setDay(!hour);
    setDark(hour >= DARK);
    latest.current.onLight?.(lightAt(hour));
    latest.current.onGround?.(groundOf(root.current, hours)(hour));
    if (!hour) {
      breath.current?.cancel();
      breath.current = null;
    }
    if (hour < 1 || isStill) return;
    breath.current ??= layers.current.lamp.animate(BREATH, BREATHS);
    breath.current.play();
  }, [hours, isStill]);

  const go = useCallback((hour) => {
    const { hour: last, way: before, moves: old } = now.current;
    const passed = old[0]?.currentTime ?? 0;
    const way = wayOf({ from: before ? before.at(passed) : last, pace: before?.paceAt(passed), to: hour, whole: isStill ? STILL.lasts : latest.current.lasts });
    const cuts = CUTS.map((offset) => ({ offset, hour: way.at(offset * way.lasts) }));
    const moves = hours.names.flatMap((name) => {
      const el = layers.current[name];
      const frames = cuts.map(({ offset, hour }) => {
        const { visibility, ...moving } = hours.styleAt(name, hour);
        return { offset, ...moving };
      });
      dress(el, hours.styleAt(name, hour));
      if (frames.every((frame) => frame.opacity === frames[0].opacity && frame.translate === frames[0].translate)) return [];
      el.style.visibility = 'visible';
      return el.animate(frames, { duration: way.lasts, fill: 'both' });
    });
    old.forEach((move) => move.cancel());
    // Turned round it goes on in the very next frame: a browser lets what is new stand for one or two
    if (before) moves.forEach((move) => (move.startTime = document.timeline.currentTime));
    breath.current?.pause();
    now.current = { hour, way, moves };
    setDay(false);

    /** What comes on the way: a clock that moves nothing, and stops when the others do */
    const after = (duration, does) => {
      const clock = root.current.animate([], { duration });
      moves.push(clock);
      clock.finished.then(does, () => {});
    };
    const tell = (light) => latest.current.onLight?.(light);
    tell(lightAt(way.at(0)));
    (isStill ? [{ light: lightAt(hour), at: way.when(STILL.turns) }] : way.lights).forEach(({ light, at }) => after(Math.max(0, at - AHEAD), () => tell(light)));
    if (hour) after(way.when(DARK), () => setDark(true));
    else setDark(false);
    // On a slow line the next paintings may not be there yet: it waits for them in the light that is there
    (hour ? hours.moments.slice(2) : []).forEach((moment) => {
      const ready = seen([moment]);
      after(way.when(hours.neededAt(moment)), () => {
        if (pictures(root.current, moment).every((img) => DECODED.has(img))) return;
        const held = moves.filter((move) => move.playState === 'running');
        held.forEach((move) => move.pause());
        ready.then(() => now.current.moves === moves && held.forEach((move) => move.play()));
      });
    });
    const ground = groundOf(root.current, hours);
    const tells = setInterval(() => latest.current.onGround?.(ground(way.at(moves[0].currentTime))), TELLS);
    // Cancelled, it has set out anew
    Promise.all(moves.map((move) => move.finished)).then(() => stand(hour), () => {}).finally(() => clearInterval(tells));
  }, [hours, isStill, stand, seen]);

  useEffect(() => {
    // One that doesn't come keeps nobody waiting for the others
    Promise.allSettled(decoded(root.current, 'day')).then(() => setThere(true));
  }, []);

  useEffect(() => {
    if (to && !isWanted) return undefined;
    let isLeft = false;
    const { way, hour } = now.current;
    const isPut = isLed || (!way && hour === to);
    // Put somewhere it stands there as a whole; else it sets out with the first of them. Reduced motion: it is soon over, and needs all
    const ready = isPut || isStill ? (whole.current ??= seen(hours.moments)) : seen(hours.moments.slice(0, 2));
    (to ? ready : Promise.resolve()).then(() => {
      if (isLeft) return;
      if (isPut) stand(to);
      else go(to);
    });
    return () => {
      isLeft = true;
    };
  }, [to, isLed, isWanted, lasts, hours, isStill, seen, go, stand]);
  useEffect(() => {
    if (!isWanted) whole.current = null;
  }, [isWanted]);

  useEffect(() => {
    if (!isSoon || !isThere) return undefined;
    // Safari doesn't tell when it is idle
    const asked = window.requestIdleCallback ? requestIdleCallback(() => setFetched(true)) : setTimeout(() => setFetched(true), 800);
    return () => {
      (window.cancelIdleCallback ?? clearTimeout)(asked);
      setFetched(false);
    };
  }, [isSoon, isThere]);

  useEffect(() => () => {
    now.current.moves.forEach((move) => move.cancel());
    breath.current?.cancel();
  }, []);

  return { hours, root, put, first, isWanted, isThere, isDark };
}

const pictures = (root, moment) => [...root.querySelectorAll(`img[data-moment="${moment}"]`)];
/** Those that could be seen once: it waits for none of them again. */
const DECODED = new WeakSet();
const decoded = (root, moment) => pictures(root, moment).map((img) => img.decode().then(() => DECODED.add(img)));
const dress = (el, style) => el && Object.assign(el.style, style);

/** (hour) => the ground's colour at it, from the colours the stylesheet gives to each moment's. */
function groundOf(root, { groundAt }) {
  const grounds = [root, ...root.querySelectorAll('.valley-night__ground')].map((el) => getComputedStyle(el).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number));
  return (hour) => `rgb(${groundAt(hour, grounds).map(Math.round).join(' ')})`;
}
