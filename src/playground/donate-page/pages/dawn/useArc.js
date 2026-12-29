import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';

/* How firmly the arc is drawn to where it goes: at 6 it is there within a second, without a swing past it */
const PULL = 6;
// A finger has to go this far before it takes the arc along, in px; less is a press
const TAKES = 8;
// Letting go, the arc goes on for this long at the finger's pace before the nearest sun is asked for, in seconds
const GOES_ON = 0.16;

const mod = (n, count) => ((n % count) + count) % count;
/** The short way round: how far sun i is from what is in front, from -count/2 to count/2. */
const around = (d, count) => mod(d + count / 2, count) - count / 2;

/**
 * The row of suns on their arc: one number says how far it has been turned, and each sun's place is its distance from the one in front (--d, and without its sign
 * --n: dawn-arc.css draws the arc from them). It has no end: after the last comes the first.
 *
 *   const arc = useArc(slides.length);
 *   <section {...arc.hold}>  a finger drags from anywhere in it, a mouse only on the suns
 *     <div ref={arc.stage}> <button ref={arc.sun(i)} />
 *
 * front: the one in front, from the moment it is nearest;  step(dir), goTo(i): quick presses add up
 * Reduced motion: the arc doesn't turn. Its light goes, and comes with the next in front.
 */
export function useArc(count) {
  const [front, setFront] = useState(0);
  const stage = useRef(null);
  const suns = useRef([]);
  const turn = useRef({ at: 0, speed: 0, goal: 0, frame: 0 }).current;
  const press = useRef(null);
  const wasDragged = useRef(false);

  const place = useCallback(() => {
    suns.current.slice(0, count).forEach((sun, i) => {
      if (!sun) return;
      const d = around(i - turn.at, count);
      sun.style.setProperty('--d', d.toFixed(4));
      sun.style.setProperty('--n', Math.abs(d).toFixed(4));
    });
    setFront(mod(Math.round(turn.at), count));
  }, [count, turn]);

  useLayoutEffect(place, [place]);
  useEffect(() => () => cancelAnimationFrame(turn.frame), [turn]);

  /** Drawn to its goal from wherever it is, at the pace it has (a spring that doesn't swing). */
  function settle(goal) {
    turn.goal = goal;
    cancelAnimationFrame(turn.frame);
    let before = performance.now();
    const go = (now) => {
      const t = Math.min(0.05, Math.max(0, now - before) / 1000);
      before = now;
      const off = turn.at - turn.goal;
      const c = turn.speed + PULL * off;
      const fades = Math.exp(-PULL * t);
      turn.at = turn.goal + (off + c * t) * fades;
      turn.speed = (turn.speed - PULL * c * t) * fades;
      const isThere = Math.abs(turn.at - turn.goal) < 0.0006 && Math.abs(turn.speed) < 0.004;
      if (isThere) Object.assign(turn, { at: turn.goal, speed: 0 });
      place();
      if (!isThere) turn.frame = requestAnimationFrame(go);
    };
    turn.frame = requestAnimationFrame(go);
  }

  async function turnTo(goal) {
    if (!prefersReducedMotion()) return settle(goal);
    turn.goal = goal;
    const light = (opacity) => stage.current.animate({ opacity }, { duration: ms('--dur'), easing: token('--ease-tone') });
    await light([1, 0]).finished;
    turn.at = turn.goal;
    place();
    light([0, 1]);
  }

  const step = (dir) => turnTo(Math.round(turn.goal) + dir);
  const goTo = (i) => turnTo(Math.round(turn.goal) + around(i - Math.round(turn.goal), count));

  const hold = {
    onPointerDown: (e) => {
      wasDragged.current = false;
      if (e.button || !e.isPrimary || (e.pointerType === 'mouse' && !stage.current.contains(e.target))) return;
      press.current = { x: e.clientX, isDragging: false };
    },
    onPointerMove: (e) => {
      const held = press.current;
      if (!held) return;
      if (!held.isDragging) {
        if (Math.abs(e.clientX - held.x) < TAKES) return;
        cancelAnimationFrame(turn.frame);
        e.currentTarget.setPointerCapture(e.pointerId);
        Object.assign(held, { isDragging: true, x: e.clientX, from: turn.at, began: Math.round(turn.at), wide: px('--dawn-spread', stage.current), when: e.timeStamp });
        turn.speed = 0;
        return;
      }
      const at = held.from - (e.clientX - held.x) / held.wide;
      const t = Math.max(1, e.timeStamp - held.when) / 1000;
      turn.speed += ((at - turn.at) / t - turn.speed) * Math.min(1, t * 20);
      turn.at = at;
      held.when = e.timeStamp;
      place();
    },
    onPointerUp: (e) => letGo(e, true),
    onPointerCancel: (e) => letGo(e, false),
    // What a drag ends on was not pressed
    onClickCapture: (e) => {
      if (!wasDragged.current) return;
      wasDragged.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };

  function letGo(e, goesOn) {
    const held = press.current;
    press.current = null;
    if (!held?.isDragging) return;
    wasDragged.current = goesOn;
    // Held still before it was let go
    if (e.timeStamp - held.when > 80) turn.speed = 0;
    const goal = Math.round(turn.at + (goesOn ? turn.speed * GOES_ON : 0));
    settle(Math.min(held.began + 1, Math.max(held.began - 1, goal)));
  }

  return { front, stage, sun: (i) => (el) => (suns.current[i] = el), step, goTo, hold };
}
