import { over, under } from '#lib/around.js';
import { comesUp, ms, prefersReducedMotion, px, token } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';

/*
  The one movement of this page: the lines part, and something opens between them. What was pressed keeps its place on the screen; all else glides to
  its new place around it, and what was open closes at the same time.

  In the section that parts, an element says what it is:

    data-glides           it goes to its new place by itself: a word, a line, a head. Never one inside another
    data-frame            a photograph's frame, of one shape in its line and of another when it is open. In it lies the whole photograph (WholePhoto.jsx),
                          and the way leads from the one cut to the other
    data-leaf             what opens under a line, from the line down (a role). Closed it is display: none; as it closes it has data-folds, and its sheet
                          then draws it over what follows, taking no room
    data-says             words that come by light once there is room, and go at once
    data-ground           what the section's colour is painted on
*/

/** How many steps of the way a photograph is told of: its frame goes evenly, which one scale and one cut alone wouldn't give. */
const STEPS = 16;
/**
 * What goes to a lower line goes down first and then to the side, and up again the other way round: so words never cross each other or a photograph.
 * How far down it is, and how far to the side, p of the way.
 */
const falls = (p, by) => 1 - (1 - p) ** by;
const turning = (isDown, by) => ({ down: (p) => (isDown ? falls(p, by) : 1 - falls(1 - p, by)), aside: (p) => (isDown ? p ** 2 : 1 - (1 - p) ** 2) });
/** How much sooner: a word that goes one line down; one that goes under a photograph, with other lines below it; the top of a photograph under its word. */
const WORD = 2.4;
const UNDER = 1.6;
const PHOTO = 3;

/** Where the words of what opens begin to come, as a share of the way. */
const SAY_AT = 0.6;

const boxOf = (el) => el.getBoundingClientRect();
const between = (a, b, p) => a + (b - a) * p;
const mix = (a, b, p) => ({ left: between(a.left, b.left, p), top: between(a.top, b.top, p), width: between(a.width, b.width, p), height: between(a.height, b.height, p) });
const moved = ({ left, top, width, height }, x, y) => ({ left: left + x, top: top + y, width, height });
const isSeen = ({ top, height }) => top < window.innerHeight && top + height > 0;
const isDrawn = (el) => el.getClientRects().length > 0;

/** What each is on: { motion, ends(), now() }. Another press takes it from where it is seen. */
const going = new WeakMap();
const stops = (el) => {
  const one = going.get(el);
  going.delete(el);
  one?.motion.cancel();
  one?.ends?.();
};

/**
 * section: the element that parts
 * change:  sets the state, at once (flushSync)
 * pressed: what keeps its place on the screen; left out, the page stays where it is
 * opened(): after the change, what has opened and is to be seen: the page goes on by as much as that needs, and no further than under the header
 */
export function part(section, change, { pressed, opened = () => null } = {}) {
  const all = (what) => [...section.querySelectorAll(`[data-${what}]`)];
  const around = [...over(section), ...under(section)];
  const ground = section.querySelector('[data-ground]');
  const before = section.getBoundingClientRect();

  const glided = new Map([...all('glides'), ...around].filter(isDrawn).map((el) => [el, boxOf(el)]));
  const framed = new Map(all('frame').map((el) => [el, seenFrame(el)]));
  const leaves = new Map(all('leaf').map((el) => [el, seenLeaf(el)]));
  const heldAt = pressed && boxOf(pressed).top;
  const isReduced = prefersReducedMotion();
  const gone = isReduced ? [] : all('says').filter(isDrawn).map((el) => [el, el.cloneNode(true), boxOf(el), getComputedStyle(el).opacity]);

  [...glided.keys(), ...[...framed.keys()].map((el) => el.firstElementChild), ...leaves.keys(), ground, ...all('says')].forEach((el) => el && stops(el));
  change();

  if (pressed) {
    const at = boxOf(pressed).top;
    const what = opened();
    const foot = what ? boxOf(what).bottom - at : 0;
    // The phone's bottom bar stands over the window's foot
    const low = window.innerHeight - (window.innerWidth < 821 ? px('--tabbar-h') : 0) - 28;
    const high = px('--nav-h') + 20;
    const goal = what ? Math.min(heldAt, Math.max(high, Math.min(heldAt, low - foot))) : Math.max(heldAt, high);
    window.scrollBy({ top: at - goal, behavior: 'instant' });
  }

  if (isReduced) {
    all('says').filter((el) => isDrawn(el) && opened()?.contains(el)).forEach(comesUp);
    return;
  }

  const pace = paceOf(section, '--between-part');
  const way = { duration: pace.ms, easing: pace.css };
  const run = (el, frames, how, more) => {
    const motion = el.animate(frames, how);
    const one = { motion, ...more };
    going.set(el, one);
    motion.onfinish = () => going.get(el) === one && stops(el);
  };

  // Everything is measured before anything moves
  const things = [...new Set([...glided.keys(), ...all('glides')])].filter((el) => el.isConnected && isDrawn(el));
  const placed = new Map(things.map((el) => [el, boxOf(el)]));
  const frames = [...framed].map(([el, was]) => [el, was, seenFrame(el)]);

  for (const [el, is] of placed) {
    const was = glided.get(el);
    // It is new here
    if (!was) {
      run(el, { opacity: [0, 1] }, { duration: ms('--dur-slow'), delay: ms('--dur-quick'), easing: token('--ease-tone'), fill: 'backwards' });
      continue;
    }
    const [x, y] = [was.left - is.left, was.top - is.top];
    if ((!isSeen(was) && !isSeen(is)) || Math.abs(x) + Math.abs(y) < 0.5) continue;
    run(el, { transform: glide(x, y, turnOf(el)) }, way);
  }

  for (const [el, was, is] of frames) {
    if (!isSeen(was.frame) && !isSeen(is.frame)) continue;
    const first = firstOf(el);
    const line = isUnder(el) && { from: glided.get(first).top, to: placed.get(first).top };
    goesOver(el, was, is, line, (steps, more) => run(el.firstElementChild, steps, way, more));
  }

  /** The first word of the line it stands in. */
  function firstOf(el) {
    return el.closest('button')?.querySelector('[data-glides]');
  }

  /** Whether the photograph of a line stands under its first word when it is large, and not beside it. */
  function isUnder(el) {
    const first = el && firstOf(el);
    const [, was, is] = frames.find(([one]) => one === el) ?? [];
    if (!is || !glided.has(first) || !placed.has(first)) return false;
    return was.frame.width > is.frame.width ? was.frame.top > glided.get(first).bottom - 8 : is.frame.top > placed.get(first).bottom - 8;
  }

  /** A word that comes to another line, seen from the first of its line, or of its half of it: { by, isDown, sooner }. */
  function turnOf(el) {
    const line = el.closest('button');
    const under = line && isUnder(line.querySelector('[data-frame]'));
    const from = line && (under ? firstOf(el) : el.parentElement.querySelector('[data-glides]'));
    if (!from || from === el || !glided.has(from)) return null;
    const [was, is] = [glided, placed].map((at) => ({ x: at.get(el).left - at.get(from).left, y: at.get(el).top - at.get(from).top }));
    const by = { x: was.x - is.x, y: was.y - is.y };
    return Math.abs(by.y) > 4 ? { by, isDown: by.y < 0, sooner: under ? UNDER : WORD } : null;
  }

  for (const el of all('leaf')) {
    const was = leaves.get(el) ?? { high: 0 };
    const isOpen = isDrawn(el);
    if (!was.high && !isOpen) continue;
    if (!isOpen) el.dataset.folds = '';
    const { top, height } = boxOf(el);
    const from = was.high ? was.top : (glided.get(el.previousElementSibling)?.bottom ?? top);
    const cut = (high) => `inset(0 -100vw ${height - high}px)`;
    run(el, { transform: [`translateY(${from - top}px)`, 'none'], clipPath: [cut(was.high), cut(isOpen ? height : 0)] }, way, { ends: () => delete el.dataset.folds });
  }

  if (ground) {
    const is = section.getBoundingClientRect();
    const longer = Math.max(0, before.height - is.height);
    ground.style.bottom = `${-longer}px`;
    const high = is.height + longer;
    run(
      ground,
      { transform: [`translateY(${before.top - is.top}px)`, 'none'], clipPath: [`inset(0 0 ${high - before.height}px)`, `inset(0 0 ${longer}px)`] },
      way,
      { ends: () => (ground.style.bottom = '') },
    );
  }

  const here = boxOf(section);
  for (const [el, copy, at, light] of gone) {
    // (words that stay stay)
    if (isDrawn(el)) continue;
    copy.removeAttribute('id');
    copy.setAttribute('aria-hidden', 'true');
    copy.removeAttribute('data-says');
    Object.assign(copy.style, { position: 'absolute', margin: 0, left: `${at.left - here.left}px`, top: `${at.top - here.top}px`, width: `${at.width}px` });
    section.append(copy);
    copy.animate({ opacity: [light, 0] }, { duration: ms('--dur-quick'), easing: token('--ease-tone'), fill: 'forwards' }).onfinish = () => copy.remove();
  }
  const stayed = new Set(gone.filter(([el]) => isDrawn(el)).map(([el]) => el));
  for (const el of all('says')) {
    if (!isDrawn(el) || stayed.has(el)) continue;
    run(el, { opacity: [0, 1] }, { duration: ms('--dur-slow'), delay: pace.ms * SAY_AT, easing: token('--ease-tone'), fill: 'backwards' });
  }
}

/** The way of something that lay x and y from where it is now. turn: (turnOf) it leaves its line on the way */
function glide(x, y, turn) {
  if (!turn) return [`translate(${x}px, ${y}px)`, 'none'];
  const { down, aside } = turning(turn.isDown, turn.sooner);
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const p = i / STEPS;
    const left = (x - turn.by.x) * (1 - p) + turn.by.x * (1 - aside(p));
    const top = (y - turn.by.y) * (1 - p) + turn.by.y * (1 - down(p));
    return `translate(${left.toFixed(2)}px, ${top.toFixed(2)}px)`;
  });
}

/** How a photograph is seen just now, also on its way: its frame and the whole of it, on the screen, and how round the frame's corners are. */
function seenFrame(el) {
  const now = going.get(el.firstElementChild)?.now;
  if (now) return now(boxOf(el));
  return { frame: boxOf(el), whole: boxOf(el.firstElementChild), round: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 };
}

/** What is seen of a leaf just now. */
function seenLeaf(el) {
  if (!isDrawn(el)) return { high: 0 };
  const { top, height } = boxOf(el);
  const cut = parseFloat(getComputedStyle(el).clipPath.match(/inset\(\S+ \S+ ([-\d.]+)px/)?.[1]) || 0;
  return { top, high: height - cut };
}

/**
 * The photograph goes from one frame to another. It is always the larger of the two that moves, made small, so that it is sharp all the way; and frame
 * and photograph each go evenly, so that the words beside it never touch it.
 * line: (on a phone) where the word it stands under was and is: from under that word its top goes first, and then its sides
 */
function goesOver(el, was, is, line, run) {
  const same = ['left', 'top', 'width', 'height'].every((side) => Math.abs(was.frame[side] - is.frame[side]) < 0.5);
  if (same) return;
  const photo = el.firstElementChild;
  const at = boxOf(el);
  const rel = ({ frame, whole, round }) => ({ frame: moved(frame, -at.left, -at.top), whole: moved(whole, -at.left, -at.top), round });
  const [from, to] = [rel(was), rel(is)];
  const wide = Math.max(from.whole.width, to.whole.width);
  const high = (wide * to.whole.height) / to.whole.width;
  const { down, aside } = turning(to.frame.width > from.frame.width, PHOTO);
  const frameAt = (p) => {
    const even = mix(from.frame, to.frame, p);
    if (!line) return even;
    const under = [from.frame.top + at.top - line.from, to.frame.top + at.top - line.to];
    const top = between(line.from, line.to, p) - at.top + between(...under, down(p));
    const left = between(from.frame.left, to.frame.left, aside(p));
    const right = between(from.frame.left + from.frame.width, to.frame.left + to.frame.width, aside(p));
    return { left, top, width: right - left, height: even.top + even.height - top };
  };
  const step = (p) => {
    const frame = frameAt(p);
    const whole = mix(from.whole, to.whole, p);
    const scale = whole.width / wide;
    const cut = [
      frame.top - whole.top,
      whole.left + whole.width - frame.left - frame.width,
      whole.top + whole.height - frame.top - frame.height,
      frame.left - whole.left,
    ].map((side) => `${(side / scale).toFixed(2)}px`);
    return {
      transform: `translate(${whole.left.toFixed(2)}px, ${whole.top.toFixed(2)}px) scale(${scale.toFixed(5)})`,
      clipPath: `inset(${cut.join(' ')} round ${(between(from.round, to.round, p) / scale).toFixed(2)}px)`,
    };
  };
  Object.assign(photo.style, { left: 0, top: 0, width: `${wide}px`, height: `${high}px`, transformOrigin: '0 0' });
  el.dataset.moves = '';
  run(Array.from({ length: STEPS + 1 }, (_, i) => step(i / STEPS)), {
    ends: () => {
      for (const side of ['left', 'top', 'width', 'height', 'transform-origin']) photo.style.removeProperty(side);
      delete el.dataset.moves;
    },
    now: (box) => {
      const p = going.get(photo).motion.effect.getComputedTiming().progress ?? 1;
      return {
        frame: moved(frameAt(p), box.left, box.top),
        whole: moved(mix(from.whole, to.whole, p), box.left, box.top),
        round: between(from.round, to.round, p),
      };
    },
  });
}
