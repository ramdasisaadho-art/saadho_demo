import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';

/** What folds goes by light, a line in this time, ms: the last first, each before what stands under it has come up to it. */
const AWAY = 140;
/** What was opened stands at least this far from the edges of what it slides in, in px. */
const CLEAR = 14;
/** What comes beside those that go aside begins so many px before they are clear of it: they have gone those before it is light
    enough to be seen. */
const SOONER = 10;

/**
 * As one of several parts unfolds and another folds, what stands under them glides to its new place from where it is
 * seen; and each line of what unfolds comes only once there is room for all of it, so that no word is ever cut through.
 * whole:   a ref to what they stand in. In it
 *   data-shifts    each that goes to the side, from the middle to the left or back
 *   data-glides    each that moves; it may stand in another. Its first [data-said] says where it stands
 *   data-unfolds   what unfolds in the nearest of those: as high as what is in it, or 0
 *   data-comes     what comes in it, one after another: a number, the steps it waits after its line has room
 *   data-away      what is folding, and is no longer in the page's height
 *   data-open      the one that is open
 * follows: a ref to what stands under them all, outside of it, or nothing
 * told:    what decides which is open
 * What unfolds beside the others (its CSS says --aside: 1) is in no one's way: it comes as soon as those are clear of it.
 * Where they slide ([data-scrolls]), the one that opens is brought into sight on the way, its beginning first.
 * Where all of it has room, that says `data-moves` meanwhile: its CSS cuts nothing off at its foot then.
 * The CSS of `whole` says --opens, the pace; and on what comes, --comes-from, where from; --comes, how long and how;
 * --comes-wait, ms at least before any; --comes-step, ms from one to the next in a line; and --comes-by, ms from one
 * group to the next (--nth). Where it says --by-frame: 1, what they stand on is drawn anew for each frame (its clip, its height), while an
 * animation of `transform` runs ahead of that by itself, by a frame: so they are moved by --unfolds-x and --unfolds-y there, in one step with it. Turned on the way, all goes on from where it is. Reduced motion: light alone.
 */
export function useUnfolds(whole, { follows, told }) {
  const last = useRef(told);
  const seen = useRef(null);
  const running = useRef([]);
  // Where all stands is looked at before anything changes, and so while it is being drawn
  if (told !== last.current) {
    last.current = told;
    seen.current = whole.current?.offsetParent && look(whole.current, follows?.current);
  }

  useLayoutEffect(() => {
    const was = seen.current;
    seen.current = null;
    if (!was) return;
    running.current.forEach((motion) => motion.cancel());
    running.current = [];
    const play = (el, frames, how) => {
      const motion = el.animate(frames, how);
      running.current.push(motion);
      return motion;
    };
    const root = whole.current;
    const slides = root.closest('[data-scrolls]');
    slides?.removeAttribute('data-moves');
    const opened = [...root.querySelectorAll('[data-open]')].find((el) => el.offsetParent && !was.opened.has(el));
    if (opened && slides) bringIntoSight(opened, slides);
    const now = look(root, follows?.current);
    const still = prefersReducedMotion();
    const pace = paceOf(root, '--opens');
    const glide = { duration: still ? 0 : pace.ms, easing: pace.css };
    const byFrame = getComputedStyle(root).getPropertyValue('--by-frame').trim() === '1';
    const move = (el, x, y) => play(el, byFrame ? { '--unfolds-x': [`${x}px`, '0px'], '--unfolds-y': [`${y}px`, '0px'] } : { transform: [`translate(${x}px, ${y}px)`, 'none'] }, glide);
    const shifts = [...root.querySelectorAll('[data-shifts]')].filter((el) => was.sides.has(el)).map((el) => ({ el, x: was.sides.get(el).left - now.sides.get(el).left }));
    const by = new Map([...now.parts].map(([el, { said }]) => [el, (was.parts.get(el)?.said ?? said) - said]));
    const all = [...now.parts.keys()];

    // All of it is read before anything moves. What is new in what unfolds has no room of its own yet
    const partOf = (room) => room.closest('[data-glides]');
    const roomOf = (el) => {
      let room = el.closest('[data-unfolds]');
      while (room && !was.parts.has(partOf(room))) room = room.parentElement.closest('[data-unfolds]');
      return room;
    };
    /** How far a name reaches: the open one's sign comes after it */
    const endOf = (el) => Math.max(...[el, ...(el.closest('[data-open]') ? el.children : [])].map((one) => one.getBoundingClientRect().right));
    /** How far the names have to have gone aside until they are clear of a room beside them: 0 to 1 */
    const clear = (room) => {
      const { left } = room.getBoundingClientRect();
      return Math.max(0, ...shifts.filter(({ el, x }) => x > 0 && el.matches('[data-said]')).map(({ el, x }) => (endOf(el) + x - SOONER - left) / x));
    };
    const coming = [...root.querySelectorAll('[data-comes]')].filter((el) => el.offsetParent && !el.closest('[data-away]') && (was.light.get(el)?.goes ?? true));
    const rooms = [...root.querySelectorAll('[data-unfolds]')].filter((room) => room.offsetParent && was.parts.has(partOf(room)) && now.parts.has(partOf(room))).map((room) => {
      const part = partOf(room);
      const next = all.slice(all.indexOf(part) + 1).find((el) => !part.contains(el));
      const end = ({ parts, bottom }) => (next ? parts.get(next)?.top : (parts.get(part.parentElement.closest('[data-glides]'))?.end ?? bottom)) ?? bottom;
      const box = room.getBoundingClientRect().top;
      const has = end(was) - was.parts.get(part).top - (box - now.parts.get(part).top);
      const full = room.offsetHeight;
      const isBeside = isAside(room);
      const cleared = isBeside && clear(room);
      const lines = coming.filter((el) => roomOf(el) === room).map((el) => {
        const needs = isBeside ? cleared : (el.getBoundingClientRect().bottom - box - has) / Math.max(1, full - has);
        const css = getComputedStyle(el);
        const number = (name) => parseFloat(css.getPropertyValue(name)) || 0;
        const late = Number(el.dataset.comes) * number('--comes-step') + number('--nth') * number('--comes-by');
        return { el, delay: Math.max(number('--comes-wait'), pace.timeAt(Math.min(1, Math.max(0, needs))) * pace.ms) + late, from: css.getPropertyValue('--comes-from').trim() || '0 0', comes: paceOf(el, '--comes') };
      });
      return { room, has, full, isBeside, lines };
    });

    const under = new Map(rooms.map(({ room }) => [room, underName(room)]));

    const glides = [];
    if (was.under && now.under) {
      const [x, y] = [was.under.left - now.under.left, was.under.top - now.under.top];
      if (Math.hypot(x, y) > 0.5) glides.push(move(follows.current, x, y));
    }
    for (const [el, y] of by) {
      // What is new comes with what it stands in
      if (!was.parts.has(el)) continue;
      const own = y - (by.get(el.parentElement.closest('[data-glides]')) ?? 0);
      if (Math.abs(own) > 0.5) glides.push(move(el, 0, own));
    }
    for (const { el, x } of shifts) if (Math.abs(x) > 0.5) move(el, x, 0);
    for (const { room, has, full, isBeside, lines } of rooms) {
      // What folds stays where it is seen, where its part's own line is higher or lower now
      const lower = was.open.has(room) && !full ? was.open.get(room) - under.get(room) : 0;
      if (Math.abs(lower) > 0.5) play(room, { transform: [`translateY(${lower}px)`, `translateY(${lower}px)`] }, glide);
      if (!isBeside && Math.abs(full - has) > 0.5 && (full || was.open.has(room))) glides.push(play(room, { clipPath: [`inset(-20px -40px ${full - has}px)`, 'inset(-20px -40px 0)'] }, glide));
      for (const { el, delay, from, comes: { ms, css } } of lines) {
        // Called back while it is still going, it goes on from there
        const light = was.light.get(el)?.light ?? 0;
        play(el, { opacity: [light, 1], translate: [still || light ? '0 0' : from, '0 0'] }, { duration: ms, easing: css, delay: still || light ? 0 : delay, fill: 'backwards' });
      }
    }
    for (const el of root.querySelectorAll('[data-away] [data-comes]')) {
      if (was.light.get(el)?.goes ?? true) continue;
      const { light, needs } = was.light.get(el);
      play(el, { opacity: [light, 0] }, { duration: AWAY, delay: still ? 0 : Math.max(0, pace.timeAt(1 - needs(roomLeft(el))) * pace.ms - AWAY), fill: 'both' });
    }

    // What it slides in is as low at once as it is going to be, and would cut off what is still under that
    if (!slides || !glides.length || root.getBoundingClientRect().bottom > slides.getBoundingClientRect().bottom) return;
    slides.setAttribute('data-moves', '');
    Promise.all(glides.map(({ finished }) => finished)).then(() => slides.removeAttribute('data-moves'), () => {});
  }, [whole, follows, told]);
}

/** Where all of it is seen just now, in the window: { parts: each that glides, sides: of each that shifts, bottom, under: what follows,
    opened: those that are, open: their rooms, and how far under the name, light: of each that comes, and whether it `goes` just now }. */
function look(root, follows) {
  const isThere = (el) => el.offsetParent && !el.parentElement.closest('[data-away]');
  const seen = (which) => [...root.querySelectorAll(which)].filter(isThere);
  return {
    parts: new Map(
      seen('[data-glides]').map((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return [el, { top, end: bottom, said: (el.querySelector('[data-said]') ?? el).getBoundingClientRect().top }];
      }),
    ),
    bottom: root.getBoundingClientRect().bottom,
    under: follows?.getBoundingClientRect(),
    sides: new Map(seen('[data-shifts]').map((el) => [el, el.getBoundingClientRect()])),
    opened: new Set(seen('[data-open]')),
    open: new Map(seen('[data-unfolds]').filter((room) => room.offsetHeight).map((room) => [room, underName(room)])),
    light: new Map(
      [...root.querySelectorAll('[data-comes]')].filter((el) => el.offsetParent).map((el) => {
        const { bottom } = el.getBoundingClientRect();
        // How much of a room has to be there still for it to be seen whole: 0 to 1
        const boxes = new Map(roomsOf(el).map((room) => [room, room.getBoundingClientRect()]));
        const needs = (room) => (isAside(room) ? 1 : Math.min(1, (bottom - boxes.get(room).top) / boxes.get(room).height));
        const { opacity, visibility } = getComputedStyle(el);
        return [el, { light: visibility === 'hidden' ? 0 : Number(opacity), needs, goes: !isThere(el) }];
      }),
    ),
  };
}

/** Whether what is in it stands beside the others, in no one's way: the CSS says so (--aside). */
const isAside = (room) => getComputedStyle(room).getPropertyValue('--aside').trim() === '1';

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

function bringIntoSight(el, room) {
  const view = room.getBoundingClientRect();
  const boxes = (isAside(el.querySelector('[data-unfolds]')) ? [...el.querySelectorAll('[data-said], [data-comes]')] : [el]).map((one) => one.getBoundingClientRect());
  const box = { top: Math.min(...boxes.map(({ top }) => top)), bottom: Math.max(...boxes.map(({ bottom }) => bottom)) };
  const under = box.bottom - view.bottom + CLEAR;
  const over = box.top - view.top - CLEAR;
  if (over < 0) room.scrollTop += over;
  else if (under > 0) room.scrollTop += Math.min(under, over);
}
