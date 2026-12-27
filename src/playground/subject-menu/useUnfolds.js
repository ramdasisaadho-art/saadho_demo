import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';

/** What folds goes by light, a line in this time, ms: the last first, each before what stands under it has come up to it. */
const AWAY = 140;

/**
 * As one of several parts unfolds and another folds, what stands under them glides to its new place from where it is
 * seen; and each line of what unfolds comes only once there is room for all of it, so that no word is ever cut through.
 * whole: a ref to what they stand in. In it
 *   data-glides    each that moves; it may stand in another. Its first [data-said] says where it stands
 *   data-unfolds   what unfolds in the nearest of those: as high as what is in it, or 0
 *   data-comes     what comes in it, one after another: a number, the steps it waits after its line has room
 *   data-away      what is folding, and is no longer in the page's height
 * told:  what decides which is open
 * The CSS of `whole` says --opens, the pace; and on what comes, --comes-from, where from; --comes, how long and how;
 * --comes-wait, ms before the first; --comes-step, ms from one to the next in a line; and --comes-by, ms from one
 * group to the next (--nth). Turned on the way, all goes on from where it is. Reduced motion: light alone.
 */
export function useUnfolds(whole, told) {
  const last = useRef(told);
  const seen = useRef(null);
  const running = useRef([]);
  // Where all stands is looked at before anything changes, and so while it is being drawn
  if (told !== last.current) {
    last.current = told;
    seen.current = whole.current?.offsetParent && look(whole.current);
  }

  useLayoutEffect(() => {
    const was = seen.current;
    seen.current = null;
    if (!was) return;
    running.current.forEach((motion) => motion.cancel());
    const play = (el, frames, how) => running.current.push(el.animate(frames, how));
    running.current = [];
    const root = whole.current;
    const now = look(root);
    const still = prefersReducedMotion();
    const pace = paceOf(root, '--opens');
    const glide = { duration: still ? 0 : pace.ms, easing: pace.css };
    const by = new Map([...now.parts].map(([el, { said }]) => [el, (was.parts.get(el)?.said ?? said) - said]));
    const all = [...now.parts.keys()];

    // All of it is read before anything moves. What is new in what unfolds has no room of its own yet
    const partOf = (room) => room.closest('[data-glides]');
    const roomOf = (el) => {
      let room = el.closest('[data-unfolds]');
      while (room && !was.parts.has(partOf(room))) room = room.parentElement.closest('[data-unfolds]');
      return room;
    };
    const coming = [...root.querySelectorAll('[data-comes]')].filter((el) => el.offsetParent && !el.closest('[data-away]') && !was.light.has(el));
    const rooms = [...root.querySelectorAll('[data-unfolds]')].filter((room) => room.offsetParent && was.parts.has(partOf(room)) && now.parts.has(partOf(room))).map((room) => {
      const part = partOf(room);
      const next = all.slice(all.indexOf(part) + 1).find((el) => !part.contains(el));
      const end = ({ parts, bottom }) => (next ? parts.get(next)?.top : (parts.get(part.parentElement.closest('[data-glides]'))?.end ?? bottom)) ?? bottom;
      const box = room.getBoundingClientRect().top;
      const has = end(was) - was.parts.get(part).top - (box - root.getBoundingClientRect().top - now.parts.get(part).top);
      const full = room.offsetHeight;
      // What lies beside, in no one's way, has its room at once
      const isBeside = getComputedStyle(room).position === 'absolute';
      const lines = coming.filter((el) => roomOf(el) === room).map((el) => {
        const needs = isBeside ? 0 : (el.getBoundingClientRect().bottom - box - has) / Math.max(1, full - has);
        const css = getComputedStyle(el);
        const number = (name) => parseFloat(css.getPropertyValue(name)) || 0;
        const late = number('--comes-wait') + Number(el.dataset.comes) * number('--comes-step') + number('--nth') * number('--comes-by');
        return { el, delay: pace.timeAt(Math.min(1, Math.max(0, needs))) * pace.ms + late, from: css.getPropertyValue('--comes-from').trim() || '0 0', comes: paceOf(el, '--comes') };
      });
      return { room, has, full, isBeside, lines };
    });

    const under = new Map(rooms.map(({ room }) => [room, underName(room)]));

    for (const [el, y] of by) {
      // What is new comes with what it stands in
      if (!was.parts.has(el)) continue;
      const own = y - (by.get(el.parentElement.closest('[data-glides]')) ?? 0);
      if (Math.abs(own) > 0.5) play(el, { transform: [`translateY(${own}px)`, 'none'] }, glide);
    }
    for (const { room, has, full, isBeside, lines } of rooms) {
      // What folds stays where it is seen, where its part's own line is higher or lower now
      const lower = was.open.has(room) && !full ? was.open.get(room) - under.get(room) : 0;
      if (Math.abs(lower) > 0.5) play(room, { transform: [`translateY(${lower}px)`, `translateY(${lower}px)`] }, glide);
      if (!isBeside && Math.abs(full - has) > 0.5 && (full || was.open.has(room))) play(room, { clipPath: [`inset(-20px -40px ${full - has}px)`, 'inset(-20px -40px 0)'] }, glide);
      for (const { el, delay, from, comes: { ms, css } } of lines) play(el, { opacity: [0, 1], translate: [still ? '0 0' : from, '0 0'] }, { duration: ms, easing: css, delay: still ? 0 : delay, fill: 'backwards' });
    }
    for (const el of root.querySelectorAll('[data-away] [data-comes]')) {
      if (!was.light.has(el)) continue;
      const { light, needs } = was.light.get(el);
      play(el, { opacity: [light, 0] }, { duration: AWAY, delay: still ? 0 : Math.max(0, pace.timeAt(1 - needs(roomLeft(el))) * pace.ms - AWAY), fill: 'both' });
    }
  }, [whole, told]);
}

/** Where all of it is seen just now: { parts: each that glides, bottom, open: the rooms that are, and how far under the name, light: of all that is there to be seen }. */
function look(root) {
  const base = root.getBoundingClientRect();
  const isThere = (el) => el.offsetParent && !el.parentElement.closest('[data-away]');
  const seen = (which) => [...root.querySelectorAll(which)].filter(isThere);
  return {
    parts: new Map(
      seen('[data-glides]').map((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return [el, { top: top - base.top, end: bottom - base.top, said: (el.querySelector('[data-said]') ?? el).getBoundingClientRect().top - base.top }];
      }),
    ),
    bottom: base.height,
    open: new Map(seen('[data-unfolds]').filter((room) => room.offsetHeight).map((room) => [room, underName(room)])),
    light: new Map(
      seen('[data-comes]').map((el) => {
        const { bottom } = el.getBoundingClientRect();
        // How much of a room has to be there still for it to be seen whole: 0 to 1
        const boxes = new Map(roomsOf(el).map((room) => [room, room.getBoundingClientRect()]));
        const needs = (room) => (getComputedStyle(room).position === 'absolute' ? 1 : Math.min(1, (bottom - boxes.get(room).top) / boxes.get(room).height));
        return [el, { light: Number(getComputedStyle(el).opacity), needs }];
      }),
    ),
  };
}

/** How far under its part's name a room begins. */
function underName(room) {
  const part = room.closest('[data-glides]');
  return room.getBoundingClientRect().top - (part.querySelector('[data-said]') ?? part).getBoundingClientRect().top;
}

/** The rooms it stands in, the nearest first. */
function roomsOf(el) {
  const rooms = [];
  for (let room = el.closest('[data-unfolds]'); room; room = room.parentElement.closest('[data-unfolds]')) rooms.push(room);
  return rooms;
}

/** Of what is folding, the room that does: the outermost. */
const roomLeft = (el) => roomsOf(el).findLast((room) => [...room.children].some((one) => one.matches('[data-away]') && one.contains(el)));
