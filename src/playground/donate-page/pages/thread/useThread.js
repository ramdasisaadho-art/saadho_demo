import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import { comesUp, prefersReducedMotion } from '#lib/motion.js';
import { makeStrand, STEP } from './strand.js';
import { crossingsOf, handAcross, handDown, lineOf, pointsOf, swung } from './way.js';

/*
  The red thread over the whole of the page's top: it measures what the thread goes by, lays it, and moves it.

    const paper = useThread({ whole, chosen, opened, near, onCome });
    <div ref={whole}>… <div className="thread__paper" ref={paper} aria-hidden="true" /></div>

  whole   the element it lies in. In it say data-thread="…": `photo` (his hand is in it), `first` (the first screen), `line` (each line of words it can lie
          under, in order), `head` (the words of the next section, which it goes by), `knot` (the place of each knot, in order)
  chosen  which `line` it lies under;  opened: which knots have been let go, `[true, false, …]`;  near: the knot somebody is about to press
  onCome  called with a knot's number as the thread has come to it

  It runs from his hand as the page opens. Then its end goes down the page with the reader, always a little ahead, and never back. It lies on three canvases, one
  for each part of the way, so that only what moves is drawn again; while nothing moves, nothing runs. Where it goes (across the page, or down it on a phone) the
  CSS says: --thread-goes.
  Reduced motion: all of it is there at once; another line, or a knot let go, comes by its light.
*/

const PARTS = ['hand', 'fall', 'gifts'];
// The thread's red end between his fingers, in parts of the photograph
const HAND = { x: 0.1455, y: 0.543 };
// How far down the screen the thread's end goes ahead of the reader
const AHEAD = 0.78;
const STARTS_MS = 700;
const FASTEST = 1050;      // px a second
const LEFT_BEHIND = 2600;  // px the reader may be ahead of it: beyond that it is there at once
const SWINGS_MS = 1500;
const OPENS_MS = 2200;
const LEANS_MS = 520;
const NEARLY = 0.13;       // how far a knot gives as one comes near it

const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

export function useThread({ whole, chosen, opened, near, onCome }) {
  const paper = useRef(null);
  const thread = useRef(null);
  const come = useEffectEvent(onCome);

  useEffect(() => {
    const it = startThread(whole.current, paper.current, (i) => come(i));
    thread.current = it;
    return it.stop;
  }, [whole]);

  useEffect(() => thread.current.goUnder(chosen), [chosen]);
  useLayoutEffect(() => thread.current?.open(opened, near), [opened, near]);
  return paper;
}

function startThread(whole, paper, onCome) {
  const still = prefersReducedMotion();
  const inks = Object.fromEntries(PARTS.map((name) => {
    const canvas = document.createElement('canvas');
    paper.append(canvas);
    return [name, { canvas, ctx: canvas.getContext('2d'), box: null }];
  }));
  const all = (name) => [...whole.querySelectorAll(`[data-thread="${name}"]`)];

  let place = null;
  let strand = null;
  let under = 0;
  let hand = null;            // the points of the first part, as they are now
  let swing = null;           // { from, t }
  let parts = null;           // the whole line, in its pieces
  let crossings = [];
  const knots = all('knot').map(() => ({ is: 0, from: 0, to: 0, t: 1, ms: OPENS_MS, hasCome: false }));
  // Where its end is: in which part, and at which piece of it
  const end = { part: 0, at: 0, speed: 0 };
  let started = false;
  let frame = 0;
  let then = 0;
  let reader = 0;             // how far down `whole` the thread may go
  const dirty = new Set();

  const handFor = (line) => {
    const { down, lines, edge, foot, width } = place;
    return down ? handDown({ hand: place.hand, under: lines[line], isRest: line === 0, edge, foot, width }) : handAcross({ hand: place.hand, under: lines[line], foot });
  };

  function measure() {
    const o = whole.getBoundingClientRect();
    const boxOf = (el) => {
      const b = el.getBoundingClientRect();
      return { left: b.left - o.left, right: b.right - o.left, top: b.top - o.top, bottom: b.bottom - o.top, width: b.width, height: b.height };
    };
    const style = getComputedStyle(whole);
    const down = style.getPropertyValue('--thread-goes').trim() === 'down';
    const photo = whole.querySelector('[data-thread="photo"] img');
    const frameBox = boxOf(photo);
    const iw = Number(photo.getAttribute('width'));
    const ih = Number(photo.getAttribute('height'));
    const scale = Math.max(frameBox.width / iw, frameBox.height / ih);
    const [px, py] = getComputedStyle(photo).objectPosition.split(' ').map((n) => parseFloat(n) / 100);
    const inFrame = { x: frameBox.left + (frameBox.width - iw * scale) * px + HAND.x * iw * scale, y: frameBox.top + (frameBox.height - ih * scale) * py + HAND.y * ih * scale };
    const lines = all('line').map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((r) => r.width > 1);
      const lowest = Math.max(...rects.map((r) => r.bottom));
      const last = rects.filter((r) => r.bottom > lowest - 6);
      return { left: Math.min(...last.map((r) => r.left)) - o.left, right: Math.max(...last.map((r) => r.right)) - o.left, y: lowest - o.top + parseFloat(style.getPropertyValue('--thread-under')) };
    });
    // Under a name it lies level as far as the longest of them goes, so that it never comes down on the next
    const widest = Math.max(...all('line').slice(1).map((el) => boxOf(el.parentElement).right));
    for (const line of lines.slice(1)) line.right = widest;
    if (down) {
      // On a phone it rests between the photograph and the names
      lines[0] = { left: frameBox.left, right: frameBox.right, y: frameBox.bottom + parseFloat(style.getPropertyValue('--thread-rests')) };
    }
    const head = boxOf(all('head')[0]);
    const left = Math.min(...lines.map((l) => l.left));
    const margin = left * 0.52;
    const size = parseFloat(style.getPropertyValue('--thread-knot'));
    place = {
      down,
      width: o.width,
      foot: boxOf(all('first')[0]).bottom,
      hand: inFrame,
      edge: frameBox.bottom,
      lines,
      margin,
      bend: Math.max(margin + 60, Math.min(head.left - 56, margin + 300)),
      size,
      gifts: all('knot').map((el) => {
        const b = boxOf(el);
        return { x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 };
      }),
      top: o.top + window.scrollY,
    };
    const width = parseFloat(style.getPropertyValue('--thread-width'));
    if (strand?.width !== width) strand = { width, ...makeStrand(width) };
    hand = handFor(under);
    swing = null;
    lay();
    boxes(boxOf);
    listen();
    PARTS.forEach((name) => dirty.add(name));
  }

  /** The line anew, from the points as they are. */
  function lay() {
    const was = parts?.hand.length;
    const isWhole = parts && end.part === PARTS.length - 1 && end.at >= parts.gifts.length - 1;
    parts = lineOf(pointsOf({ ...place, opens: knots.map((k) => k.is) }, hand));
    crossings = crossingsOf(parts.gifts);
    if (end.part === 0 && was) end.at *= parts.hand.length / was;
    const last = parts[PARTS[end.part]].length - 1;
    end.at = isWhole ? last : Math.min(end.at, last);
  }

  /** Each canvas is as large as its part may ever need. */
  function boxes() {
    const { down, width, hand: at, lines, foot, gifts, size } = place;
    const [first, last] = [gifts[0], gifts.at(-1)];
    const bounds = (pieces) => ({ x0: Math.min(...pieces.map((p) => p.x)), x1: Math.max(...pieces.map((p) => p.x)), y0: Math.min(...pieces.map((p) => p.y)), y1: Math.max(...pieces.map((p) => p.y)) });
    const fall = bounds(parts.fall);
    const wanted = {
      hand: { x0: 0, x1: down ? width : at.x + 40, y0: Math.min(at.y, lines[0].y) - 24, y1: Math.max(foot + 40, at.y + 160) },
      fall: { x0: Math.max(0, fall.x0 - 16), x1: Math.min(width, fall.x1 + 16), y0: fall.y0 - 16, y1: fall.y1 + 24 },
      gifts: down ? { x0: 0, x1: first.x + size * 4, y0: first.y - size * 6, y1: last.y + size * 4 + 130 } : { x0: 0, x1: width, y0: first.y - size * 3.6, y1: first.y + size * 2.4 },
    };
    const ratio = Math.min(window.devicePixelRatio || 1, 2.5);
    for (const name of PARTS) {
      const { x0, x1, y0, y1 } = wanted[name];
      const box = { x: Math.floor(x0), y: Math.floor(y0), w: Math.ceil(x1 - x0), h: Math.ceil((y1 - y0) / 80) * 80, ratio };
      const ink = inks[name];
      ink.canvas.style.translate = `${box.x}px ${box.y}px`;
      if (ink.box?.w !== box.w || ink.box?.h !== box.h || ink.box?.ratio !== ratio) {
        ink.canvas.width = Math.round(box.w * ratio);
        ink.canvas.height = Math.round(box.h * ratio);
        ink.canvas.style.width = `${box.w}px`;
        ink.canvas.style.height = `${box.h}px`;
      }
      ink.box = box;
    }
  }

  function draw(name) {
    const { canvas, ctx, box } = inks[name];
    const i = PARTS.indexOf(name);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!started || i > end.part) return;
    const isEnd = i === end.part;
    const line = parts[name];
    ctx.setTransform(box.ratio, 0, 0, box.ratio, -box.x * box.ratio, -box.y * box.ratio);
    strand.lay(ctx, line, { to: isEnd ? Math.floor(end.at) : line.length - 1, crossings: name === 'gifts' ? crossings : [], tip: isEnd && end.at < line.length - 1, begins: i === 0 ? 7 : 0 });
  }

  /** How many pieces the end still has to go, as far as the reader has come. */
  function ahead() {
    let far = 0;
    for (let p = end.part; p < PARTS.length; p++) {
      const line = parts[PARTS[p]];
      const from = p === end.part ? Math.floor(end.at) : 0;
      if (p === 0 || (p === 2 && !place.down && place.gifts[0].y < reader)) {
        far += line.length - from;
        continue;
      }
      let i = from;
      while (i < line.length && line[i].y < reader) i++;
      far += i - from;
      if (i < line.length) break;
    }
    return far;
  }

  function goesOn(seconds) {
    const far = ahead() * STEP;
    if (far < 1) {
      end.speed = 0;
      return false;
    }
    if (far > LEFT_BEHIND) move((far - LEFT_BEHIND) / STEP);
    const wants = Math.min(FASTEST, 36 + far * 2.2);
    end.speed += (wants - end.speed) * (1 - Math.exp(-seconds * 3.6));
    move((end.speed * seconds) / STEP);
    return true;
  }

  function move(pieces) {
    let more = pieces;
    dirty.add(PARTS[end.part]);
    while (more > 0) {
      const room = parts[PARTS[end.part]].length - 1 - end.at;
      if (more <= room) {
        end.at += more;
        more = 0;
      } else if (end.part < PARTS.length - 1) {
        more -= room;
        end.part++;
        end.at = 0;
      } else {
        end.at += room;
        more = 0;
      }
      dirty.add(PARTS[end.part]);
    }
    comes();
  }

  /** The gifts whose knot the thread has come to. */
  function comes() {
    if (end.part < 2) return;
    knots.forEach((knot, i) => {
      if (knot.hasCome) return;
      const last = parts.gifts.findLastIndex((p) => p.knot === i);
      if (end.at >= last) {
        knot.hasCome = true;
        onCome(i);
      }
    });
  }

  function tick(now) {
    frame = 0;
    const ms = Math.min(48, then ? now - then : 16);
    then = now;
    let isMoving = false;
    if (swing) {
      swing.t = Math.min(1, swing.t + ms / SWINGS_MS);
      hand = swung(swing.from, swing.to, swing.t);
      dirty.add('hand');
      if (swing.t < 1) isMoving = true;
      else swing = null;
    }
    for (const knot of knots) {
      if (knot.t >= 1) continue;
      knot.t = Math.min(1, knot.t + ms / knot.ms);
      knot.is = knot.from + (knot.to - knot.from) * ease(knot.t);
      dirty.add('gifts');
      if (knot.t < 1) isMoving = true;
    }
    if (dirty.size) lay();
    if (started && goesOn(ms / 1000)) isMoving = true;
    for (const name of dirty) draw(name);
    dirty.clear();
    if (isMoving) wake();
    else then = 0;
  }
  const wake = () => {
    frame ||= requestAnimationFrame(tick);
  };

  function listen() {
    reader = window.scrollY - place.top + window.innerHeight * AHEAD;
  }
  const scrolled = () => {
    if (!place) return;
    listen();
    wake();
  };
  const again = () => {
    if (!place) return;
    measure();
    if (still) isAllThere();
    wake();
  };

  /** All of it lies there. */
  function isAllThere() {
    end.part = 2;
    end.at = parts.gifts.length - 1;
    comes();
  }

  let timer = 0;
  let isHere = true;
  const sizes = new ResizeObserver(again);
  const photo = whole.querySelector('[data-thread="photo"] img');
  Promise.all([document.fonts.ready, photo.decode?.().catch(() => {})]).then(() => {
    if (!isHere) return;
    measure();
    sizes.observe(whole);
    all('knot').forEach((el) => sizes.observe(el.parentElement));
    timer = setTimeout(() => {
      started = true;
      if (still) {
        isAllThere();
        comesUp(paper);
      } else if (window.scrollY > place.foot) {
        // The page was opened further down: what is above lies there already
        move(ahead());
      }
      PARTS.forEach((name) => dirty.add(name));
      wake();
    }, still ? 0 : STARTS_MS);
  });
  window.addEventListener('scroll', scrolled, { passive: true });

  return {
    goUnder(line) {
      if (line === under) return;
      under = line;
      if (!place) return;
      const to = handFor(line);
      if (still) {
        hand = to;
        comesUp(inks.hand.canvas);
      } else swing = { from: hand, to, t: 0 };
      dirty.add('hand');
      wake();
    },
    open(opened, near) {
      knots.forEach((knot, i) => {
        const to = opened[i] ? 1 : near === i ? NEARLY : 0;
        if (to === knot.to) return;
        Object.assign(knot, { from: knot.is, to, t: 0, ms: to === 1 ? OPENS_MS : LEANS_MS });
        if (still) Object.assign(knot, { is: to, t: 1 });
        if (still && place) comesUp(inks.gifts.canvas);
        dirty.add('gifts');
      });
      if (place) wake();
    },
    stop() {
      isHere = false;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener('scroll', scrolled);
      Object.values(inks).forEach(({ canvas }) => canvas.remove());
    },
  };
}
