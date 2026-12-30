import { useEffect, useState, useSyncExternalStore } from 'react';

/*
  What time it is on the page. The hour is the valley's own (components/talks/read/valley/hours.js): 0 is the day, 1 the night. It goes by how far
  one has scrolled, so the light of the whole page (Ground.jsx) and of the valley at dusk (Dusk.jsx) is always the same.
*/

/** The hour at some places of the page. Between two of them it goes on evenly, but at dusk, where it sets out and arrives softly. */
const LATE = 0.1;
const SETS = 0.14;
const VIOLET = 0.76;
const BLUE = 0.94;
/** From this hour on cream is read on it, and ink no longer. */
export const TURNS = 0.6;

/** So fine that no step is seen, and nothing is drawn again for less. */
const STEP = 1 / 600;

/** How much of the way that the valley stands still is the evening falling; the rest is for reading, and for the night to come */
const FALLS = 0.6;

function makeClock() {
  let hour = 0;
  const told = new Set();
  return {
    now: () => hour,
    set(to) {
      if (to === hour) return;
      hour = to;
      told.forEach((tell) => tell());
    },
    follow(tell) {
      told.add(tell);
      return () => told.delete(tell);
    },
  };
}

const smooth = (t) => t * t * (3 - 2 * t);
const top = (el) => el.getBoundingClientRect().top + window.scrollY;

/** Where on the page which hour is: [[how far it is scrolled, the hour, 'soft'?], …] */
function hoursAlong({ noon, late, dusk }) {
  const high = window.innerHeight;
  const falls = top(dusk);
  const stands = dusk.offsetHeight - high;
  return [
    [top(noon) - high * 0.4, 0],
    [top(late) - high * 0.6, LATE],
    [falls, SETS],
    [falls + FALLS * stands, VIOLET, 'soft'],
    [falls + stands, BLUE],
    [falls + stands + high * 0.3, 1],
  ];
}

function hourAt(places, y) {
  const next = places.findIndex(([at]) => y < at);
  if (next === 0) return places[0][1];
  if (next < 0) return places.at(-1)[1];
  const [from, begins] = places[next - 1];
  const [to, ends, isSoft] = places[next];
  const t = (y - from) / (to - from);
  return begins + (ends - begins) * (isSoft ? smooth(t) : t);
}

/** The page's clock. parts: refs to where its hours turn, { noon, late, dusk } */
export function useClock({ noon, late, dusk }) {
  const [clock] = useState(makeClock);
  useEffect(() => {
    let places = [];
    let frame = 0;
    const tell = () => {
      frame = 0;
      clock.set(Math.round(hourAt(places, window.scrollY) / STEP) * STEP);
    };
    const measure = () => {
      places = hoursAlong({ noon: noon.current, late: late.current, dusk: dusk.current });
      tell();
    };
    const scrolled = () => {
      frame ||= requestAnimationFrame(tell);
    };
    const sized = new ResizeObserver(measure);
    [document.documentElement, noon.current, late.current, dusk.current].forEach((el) => sized.observe(el));
    window.addEventListener('scroll', scrolled, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      window.removeEventListener('scroll', scrolled);
    };
  }, [clock, noon, late, dusk]);
  return clock;
}

/** What the hour says to who asks: useHour(clock, (hour) => hour > 0.6). Drawn again only when that changes. */
export const useHour = (clock, read = (hour) => hour) => useSyncExternalStore(clock.follow, () => read(clock.now()), () => read(0));
