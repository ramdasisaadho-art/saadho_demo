import { useLayoutEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';

/** How quickly a thread that was let go comes to rest, per second: about 0.7s for one bead, as a hand lets it. */
const SETTLES = 8.5;
/** How long a pull goes on in the hand's own speed, in seconds, to know which bead it was meant for. */
const CARRIES = 0.18;
/** …though never in more than this, in beads per second: a flick goes on for two or three of them. */
const FASTEST = 12;
/** A pull at the picture, not at the beads, moves the thread by so much of it: a film at a time. */
const BY_PICTURE = 0.45;
/** A finger that has gone less than this, in px, has pressed; a pull that goes further moves one bead at least. */
const STILL = 7;
/** Beyond its last bead the thread gives this much of what the hand asks. */
const GIVES = 0.28;
/** A wheel or trackpad has let go after this long without a word, in ms. */
const WHEEL_ENDS = 110;

/**
 * A thread of beads that a hand pulls: where it is (`pos`, the number of the bead in the middle, 2.4 between two), how
 * it is pulled, and how it comes to rest on a bead. It moves by a finger, a mouse and a trackpad, sideways only: up
 * and down stays the page's.
 * name:   of the thread: another is begun with anew
 * stage:  ref to what may be pulled;  string: ref to the thread, on which a press is on a bead (each: data-bead)
 * count, start: how many beads, and the one it rests on;  whole: the thread stands and the light goes along it
 * draw({ pos, from, to, part, dt }): in every frame it moves: it is on the way from one bead to another, `part` of it
 * Returns { at, go(i) }: the bead it is on or nearest to, and the way to another.
 */
export function usePull({ name, stage, string, count, start, whole, draw }) {
  const [on, setOn] = useState({ name, at: start });
  const pull = useRef(null);
  const latest = useRef(draw);
  useLayoutEffect(() => {
    latest.current = draw;
  });

  useLayoutEffect(() => {
    const el = stage.current;
    const last = count - 1;
    const within = (i) => Math.min(Math.max(i, 0), last);
    let pos = start;
    let now = start;
    // At rest on a bead, or going to one: { from, to, pos, speed, since }
    let base = start;
    let way = null;
    let hand = null;
    let frame = 0;
    let before = 0;
    let wheel = 0;

    const tell = (from, to, part, dt) => {
      latest.current({ pos, from, to, part, dt });
      const near = way ? way.to : within(Math.round(pos));
      if (near !== now) setOn({ name, at: (now = near) });
    };
    const run = (time) => {
      const dt = before ? Math.min(time - before, 50) : 16;
      before = time;
      if (way) {
        const t = (time - way.since) / 1000;
        const away = way.pos - way.to;
        const left = (away + (way.speed + SETTLES * away) * t) * Math.exp(-SETTLES * t);
        pos = way.to + left;
        const part = Math.min(1, Math.max(0, 1 - left / (way.from - way.to || 1)));
        const isThere = Math.abs(left) < 0.002 && t > 0.1;
        if (isThere) pos = way.to;
        tell(way.from, way.to, isThere ? 1 : part, dt);
        if (isThere) {
          base = way.to;
          way = null;
        }
      } else {
        // The bead last passed, and the one the hand is bringing
        if (Math.abs(pos - base) >= 1) base = within(pos > base ? Math.floor(pos) : Math.ceil(pos));
        const to = within(base + Math.sign(pos - base));
        tell(base, to, to === base ? 1 : Math.min(1, Math.abs(pos - base)), dt);
      }
      // One more frame after the last, for the light, which comes a little after the hand
      frame = way || hand || latest.current.isLate?.() ? requestAnimationFrame(run) : 0;
      if (!frame) before = 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    const goTo = (i, speed = 0) => {
      const to = within(i);
      if (prefersReducedMotion()) {
        base = pos = to;
        way = null;
      } else {
        const from = to === base ? within(base + Math.sign(pos - base)) : base;
        way = { from, to, pos, speed, since: performance.now() };
      }
      wake();
    };
    pull.current = goTo;

    /** px from one bead to the next, as it is laid out now; and from a place on the screen to a bead's number. */
    const gapOf = () => {
      const [first, second] = string.current.querySelectorAll('[data-bead]');
      return second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    };
    const under = (x) => {
      const { left, width } = string.current.getBoundingClientRect();
      return (whole ? last / 2 : pos) + (x - left - width / 2) / gapOf();
    };
    const give = (p) => (p < 0 ? p * GIVES : p > last ? last + (p - last) * GIVES : p);

    const down = (e) => {
      if (e.button || !e.isPrimary) return;
      const on = string.current.contains(e.target);
      hand = { x: e.clientX, from: pos, gap: gapOf() / (on || whole ? 1 : BY_PICTURE), moved: false, on, track: [[e.timeStamp, e.clientX]] };
    };
    const move = (e) => {
      if (!hand) return;
      const by = e.clientX - hand.x;
      if (!hand.moved) {
        if (Math.abs(by) < STILL) return;
        hand.moved = true;
        hand.x = e.clientX;
        // Held as it is just now, though it was still on its way
        hand.from = pos;
        if (way) base = within(Math.round(pos));
        way = null;
        el.setPointerCapture(e.pointerId);
        el.dataset.pulled = '';
        return wake();
      }
      hand.track = [...hand.track.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientX]];
      pos = give(whole ? under(e.clientX) : hand.from - by / hand.gap);
    };
    const up = (e) => {
      if (!hand) return;
      const { moved, on, track, from, gap } = hand;
      hand = null;
      delete el.dataset.pulled;
      if (!moved) {
        if (on && e.type === 'pointerup') goTo(Math.round(under(e.clientX)));
        return;
      }
      const [[t0, x0]] = track;
      const pace = ((x0 - e.clientX) / gap) * (1000 / Math.max(e.timeStamp - t0, 16));
      const speed = Math.min(Math.max(pace, -FASTEST), FASTEST);
      let to = Math.round(pos + (whole ? 0 : speed * CARRIES));
      if (!on) to = Math.min(Math.max(to, Math.round(pos) - 1), Math.round(pos) + 1);
      if (!whole && to === Math.round(from) && Math.abs(speed) > 0.6) to += Math.sign(speed);
      goTo(to, whole ? 0 : speed);
    };
    // The press that ends a pull opens nothing
    const click = (e) => {
      if (el.dataset.held === undefined) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const held = (e) => {
      if (hand?.moved) {
        el.dataset.held = '';
        setTimeout(() => delete el.dataset.held);
      }
      up(e);
    };
    const roll = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!wheel) {
        if (way) base = within(Math.round(pos));
        way = null;
        hand = { wheel: true };
      }
      pos = Math.min(Math.max(pos + e.deltaX / gapOf(), -0.3), last + 0.3);
      clearTimeout(wheel);
      wheel = setTimeout(() => {
        wheel = 0;
        hand = null;
        goTo(Math.round(pos));
      }, WHEEL_ENDS);
      wake();
    };

    const heard = new AbortController();
    const { signal } = heard;
    el.addEventListener('pointerdown', down, { signal });
    el.addEventListener('pointermove', move, { signal });
    el.addEventListener('pointerup', held, { signal });
    el.addEventListener('pointercancel', up, { signal });
    el.addEventListener('click', click, { signal, capture: true });
    el.addEventListener('dragstart', (e) => e.preventDefault(), { signal });
    el.addEventListener('wheel', roll, { signal, passive: false });
    return () => {
      heard.abort();
      cancelAnimationFrame(frame);
      clearTimeout(wheel);
    };
  }, [name, stage, string, count, start, whole]);

  return { at: on.name === name ? on.at : start, go: (i) => pull.current(i) };
}
