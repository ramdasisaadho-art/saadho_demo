import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '#lib/motion.js';
import './ink-by-day.css';

/** How soft the edge of the dusk is as it goes over what is written, px: at any moment hardly more than one line is between the two inks. */
const EDGE = 44;

/**
 * What is written over the valley, in the light one reads by just now (skies.css). Ink can't fade into cream: on the ground between day and night the
 * colour between them can't be seen. So the dusk goes down over the page, from the first line to the last: over its edge all is cream already, under
 * it still ink. And at dawn it goes up again the same way.
 * root:     a ref to what has data-sky;  begins: the light at first
 * written:  what lies on it, as a selector: a child of it, as wide as it. The film, or its place, is the first in there
 * turned(): it has the other light
 * Returns [sky, turn(light, lasts)]; lasts: how long the edge is on its way, ms; without it the light is there at once. Turned round, it goes back
 */
export function useInk(root, { begins = 'day', written = '.reading-sky__all', turned } = {}) {
  const [sky, setSky] = useState(begins);
  const now = useRef({ light: begins, dusk: null });
  useEffect(() => () => now.current.dusk?.end(), []);
  const turn = useCallback((light, lasts) => {
    const is = now.current;
    if (light === is.light) return;
    is.light = light;
    if (is.dusk) {
      is.dusk.turnRound();
      return;
    }
    const become = () => {
      flushSync(() => setSky(light));
      if (root.current) turned?.();
    };
    if (!lasts || !root.current) {
      become();
      return;
    }
    // Underneath it is night all the way, and the day lies over that
    const isDawn = light === 'day';
    const dusk = duskOver(root.current, root.current.querySelector(written), { lasts, isDawn });
    is.dusk = dusk;
    if (!isDawn) become();
    dusk.over.then(() => {
      if (is.light === 'day') {
        flushSync(() => setSky('day'));
        if (root.current) turned?.();
      }
      dusk.end();
      is.dusk = null;
    }, () => {});
  }, [root, written, turned]);
  return [sky, turn];
}

/**
 * Lays what is written over itself once more, in the light of the day, and lets the edge of the dusk go over both: what is there comes to be seen
 * above it, and the day's goes. Each is seen through a window with one soft side, and the window goes down while what is in it goes up by as much, so
 * it stands still. The browser does that by itself, without drawing any of it anew.
 * Returns { over: a promise: it has come to its end;  turnRound();  end(): the day's is taken away }
 */
function duskOver(sheet, all, { lasts, isDawn }) {
  const high = all.offsetHeight;
  const { top } = all.getBoundingClientRect();
  const rooms = [...all.children].slice(1).map((one) => one.getBoundingClientRect()).filter(({ height }) => height);
  const from = Math.min(...rooms.map((one) => one.top)) - top;
  const to = Math.min(high, Math.max(...rooms.map((one) => one.bottom)) - top + EDGE);
  const leave = sheet.querySelector('.reading__leave');

  const day = document.createElement('div');
  const held = document.createElement('div');
  day.className = 'ink-by-day';
  day.inert = true;
  day.ariaHidden = 'true';
  day.style.height = `${2 * high}px`;
  held.style.height = `${high}px`;
  [day, held].forEach((el) => (el.dataset.sky = 'day'));
  day.append(held);
  sheet.append(day);

  const time = { duration: lasts, fill: 'both' };
  const down = (el, begins, ends) => el.animate({ translate: [`0 ${begins}px`, `0 ${ends}px`] }, time);
  const moves = [];
  if (prefersReducedMotion()) {
    moves.push(all.animate({ opacity: [0, 1] }, time), day.animate({ opacity: [1, 0] }, time));
  } else {
    all.style.maskImage = `linear-gradient(#000 calc(100% - ${EDGE}px), transparent)`;
    day.style.maskImage = `linear-gradient(transparent ${high - EDGE}px, #000 ${high}px)`;
    [all, day].forEach((el) => moves.push(down(el, from - high, to - high)));
    [...all.children, held].forEach((el) => moves.push(down(el, high - from, high - to)));
  }
  // The way out is alone at the head, where the edge comes first
  if (leave) moves.push(leave.firstElementChild.animate({ opacity: [0, 1, 1] }, { ...time, easing: 'linear' }));
  // To the very same moment, or the one wouldn't lie on the other
  moves.forEach((move) => (move.startTime = document.timeline.currentTime));
  if (isDawn) moves.forEach((move) => move.reverse());

  /** The day's is as what is there is just now, with all that moves in it. A new sentence, a second more: it is drawn once more */
  const draw = () => {
    const room = all.querySelector('[data-said-room]');
    held.replaceChildren(...[all, leave].filter(Boolean).map((el) => twinOf(el, new Set(moves))));
    held.firstElementChild.style.maskImage = '';
    if (room) day.querySelector('[data-said-room]').scrollTop = room.scrollTop;
  };
  draw();
  const watch = new MutationObserver(draw);
  watch.observe(all, { subtree: true, childList: true, characterData: true, attributes: true });
  watch.observe(sheet, { attributeFilter: ['class'] });
  const scrolled = { capture: true, passive: true };
  all.addEventListener('scroll', draw, scrolled);

  return {
    over: Promise.all(moves.map((move) => move.finished)),
    turnRound: () => moves.forEach((move) => move.reverse()),
    end() {
      watch.disconnect();
      all.removeEventListener('scroll', draw, scrolled);
      moves.forEach((move) => move.cancel());
      all.style.maskImage = '';
      day.remove();
    },
  };
}

/** The same once more, with what moves in it as far on its way; but for `but`. Of all that is said only what is in sight. */
function twinOf(el, but) {
  const twin = el.cloneNode(true);
  const twins = [twin, ...twin.querySelectorAll('*')];
  const place = new Map([el, ...el.querySelectorAll('*')].map((one, n) => [one, n]));
  // Its ring is painted by a colour of its own, which it finds by this name
  twins.forEach((one) => {
    if (one.id) one.id += '-day';
    const fill = one.getAttribute('fill');
    if (fill?.startsWith('url(#')) one.setAttribute('fill', fill.replace(')', '-day)'));
  });
  for (const move of el.getAnimations({ subtree: true })) {
    if (but.has(move)) continue;
    const { target, pseudoElement } = move.effect;
    const same = twins[place.get(target)].animate(move.effect.getKeyframes(), { ...move.effect.getTiming(), pseudoElement, composite: move.effect.composite });
    same.playbackRate = move.playbackRate;
    if (move.startTime === null) same.currentTime = move.currentTime;
    else same.startTime = move.startTime;
    if (move.playState === 'paused') same.pause();
  }
  const said = el.querySelector('.said');
  if (said) {
    const list = twins[place.get(said)];
    list.style.height = `${said.offsetHeight}px`;
    const lines = [...list.children];
    [...said.children].forEach((line, n) => {
      if (!line.hasAttribute('data-in-sight')) return lines[n].remove();
      Object.assign(lines[n].style, { position: 'absolute', margin: 0, top: `${line.offsetTop}px`, left: `${line.offsetLeft}px`, width: `${line.offsetWidth}px` });
    });
  }
  return twin;
}
