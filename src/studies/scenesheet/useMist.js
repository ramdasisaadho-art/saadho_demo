import { useEffect, useState } from 'react';

/** The first line stands so far down the window as the mist begins to go (of what a phone's bottom bar leaves of it). */
const BEGINS = 0.8;
/** The least of the window's height one scrolls from there until all is clear. */
const LEAST = 0.5;
/** From when to when each goes, of that way: the three lines, and the whole pane. What is left at the end is a little rest. */
const LINES = [[0, 0.36], [0.26, 0.62], [0.52, 0.86]];
const PANE = [0.7, 0.98];
/** How soon the mist has followed the page, in ms: a notch of a wheel is softened, and a finger still feels it at once. */
const SOFT = 110;
/** A line is written in so many ms from when it comes into the window; at the latest by this part of the scrolling until its mist goes. */
const WRITING = 1300;
const WRITTEN_BY = 0.6;
const FRAME = 1000 / 60;

const within = (v) => Math.min(Math.max(v, 0), 1);
/** Setting out and ending softly. */
const soft = (v) => {
  const t = within(v);
  return Number((t * t * (3 - 2 * t)).toFixed(4));
};

/**
 * Clears the mist by the page's scrolling, once, on the way down: writes on the pane how far each line's place is clear (--gone-1 …, 0 to 1), and the whole
 * (--gone-all). The furthest it has come is kept, half way too: scrolling up changes nothing, and down again it goes on from there. And it writes the lines in
 * the mist: --written on a line, then data-written. That goes by itself, but never comes too late: who scrolls fast has each line written before its mist goes.
 * What was out of sight is as it should be at once: whoever comes from below, or leaps past, finds it clear without a play.
 * Returns whether all is clear. From then on nothing listens or runs.
 * track: the section; what stays in the window is its first child
 */
export function useMist(track, pane) {
  const [isClear, setClear] = useState(false);

  useEffect(() => {
    if (isClear) return;
    const whole = track.current;
    const glass = pane.current;
    const [stays] = whole.children;
    const lines = [...glass.querySelectorAll('.scene-misted__lines--mist > *')];
    const written = lines.map(() => 0);
    let way = null; // where the section's top stands in the window as it begins, how long the way is, in px, and where on it each line comes into the window
    let most = 0; // the furthest one has come, 0 to 1
    let at = null; // how far the mist has followed; null: it is out of sight
    let then = 0;
    let frame = 0;
    let isNear = false;

    /** Writes on, and says whether there is more to write. */
    const write = (here, passed, isStill) =>
      lines.filter((line, i) => {
        if (written[i] >= 1 || here < way.enters[i]) return false;
        const due = (here - way.enters[i]) / ((LINES[i][0] - way.enters[i]) * WRITTEN_BY);
        written[i] = Math.max(written[i] + passed / WRITING, due);
        line.style.setProperty('--written', soft(written[i]));
        if (written[i] < 1) return true;
        line.dataset.written = isStill ? 'still' : '';
        return false;
      }).length > 0;

    const go = (now) => {
      frame = 0;
      const here = (way.from - whole.getBoundingClientRect().top) / way.long;
      const passed = then ? now - then : FRAME;
      const isWriting = write(here, passed, at === null);
      most = Math.max(most, within(here));
      const left = at === null ? 0 : (most - at) * Math.exp(-passed / SOFT);
      const isThere = left < 0.001;
      at = most - (isThere ? 0 : left);
      LINES.forEach(([from, to], i) => glass.style.setProperty(`--gone-${i + 1}`, soft((at - from) / (to - from))));
      glass.style.setProperty('--gone-all', soft((at - PANE[0]) / (PANE[1] - PANE[0])));
      if (at >= PANE[1] && !isWriting) {
        setClear(true);
        return;
      }
      const goesOn = isNear && (isWriting || !isThere);
      then = goesOn ? now : 0;
      if (goesOn) frame = requestAnimationFrame(go);
    };
    const ask = () => {
      if (isNear) frame ||= requestAnimationFrame(go);
    };

    const measure = () => {
      const high = window.innerHeight - parseFloat(getComputedStyle(lines[0]).scrollMarginBottom);
      const top = stays.getBoundingClientRect().top;
      const tops = lines.map((line) => line.getBoundingClientRect().top - top);
      const from = high * BEGINS - tops[0];
      const to = parseFloat(getComputedStyle(stays).top) - (whole.offsetHeight - stays.offsetHeight);
      const long = Math.max(from - to, window.innerHeight * LEAST);
      way = { from, long, enters: tops.map((line, i) => Math.min((from - high + line) / long, LINES[i][0] - 0.05)) };
      at = null;
      cancelAnimationFrame(frame);
      go(0);
    };
    // (it comes after useThrough's, and finds the lines' foot told)
    const sizes = new ResizeObserver(measure);
    [whole, stays, glass].forEach((el) => sizes.observe(el));

    // Near from a little under the window on, and for good: who leaps past it is told of as well
    const near = new IntersectionObserver((seen) => {
      isNear = seen.at(-1).isIntersecting;
      if (!isNear) at = null;
      ask();
    }, { rootMargin: '1000000px 0px 100px' });
    near.observe(whole);
    window.addEventListener('scroll', ask, { passive: true });
    return () => {
      sizes.disconnect();
      near.disconnect();
      window.removeEventListener('scroll', ask);
      cancelAnimationFrame(frame);
    };
  }, [track, pane, isClear]);

  return isClear;
}
