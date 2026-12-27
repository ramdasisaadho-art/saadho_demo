import { useEffect, useRef, useState } from 'react';
import { isPassing } from './leaf.js';
import { liesOver } from './liesOver.js';

/** How often it looks where one is, in ms. */
const OFTEN = 120;
/** How long the page's pace is taken over, in ms: a wheel goes by jerks, each of them quick. */
const OVER = 360;
/** Quicker than this, in screens a second, one is on the way to somewhere, the footer perhaps: nothing is put before them. */
const QUICK = 3;
/** …and quicker than this one only passes the threshold. */
const PASSES = 1;
/** How far under the screen the foot may be, in screens, before the next films are brought. */
const AHEAD = 1.5;
/** How far down the screen the line under the name may be, its share of it: there it is drawn as one comes (useComesUp.js). */
const COMES_UP = 0.86;
/** How long the threshold waits for a hand that moved among the times or by the switch, in ms. */
const HAND = 1500;

/**
 * The talks come by themselves, in two ways. As long as the foot is under the screen the next ones are put before it, as often
 * as it takes: nobody sees it, and nothing in sight moves. Where one stands at the threshold itself, because a year begins
 * there or one was quicker than they come, a moment is counted (`counts`: the foot fills its line meanwhile, and says when it
 * is full), and then it opens as at a press.
 * Whoever goes on past it, or up again, isn't pulled along: the moment is over, and begins anew once one is back. It isn't
 * counted either while the hand is among the times or the keyboard at the foot, while a film stands in sight in its player,
 * while something lies over the page, or in a tab that isn't seen.
 * foot:   a ref to the foot
 * isOn:   they come by themselves;  brings(): puts the next ones before the foot, null where a year begins;  opens(): opens the threshold
 * Returns { counts, press: a ref for the threshold, line: the props of what fills by a CSS transition, hand: those of what holds the times and the switch }
 */
export function useBySelf(foot, { isOn, brings, opens }) {
  const [counts, setCounts] = useState(false);
  if (counts && !isOn) setCounts(false);
  const press = useRef(null);
  const line = useRef(null);
  const busy = useRef(0);
  const act = useRef(brings);
  useEffect(() => {
    act.current = brings;
  });

  const isAt = () => {
    const { top, bottom } = line.current.getBoundingClientRect();
    return top > headerHeight() && bottom < window.innerHeight * COMES_UP && isFree() && performance.now() > busy.current && !hasFilmInSight(foot.current.closest('[data-list]'));
  };
  useEffect(() => {
    if (!isOn) return undefined;
    // Turned on by the hand that is there: it waits for nothing more
    busy.current = 0;
    let been = [];
    let goesDown = false;
    const see = () => {
      const [y, now] = [window.scrollY, performance.now()];
      been.push({ y, now });
      while (been.length > 2 && been[1].now <= now - OVER) been.shift();
      const since = now - been[0].now;
      if (since < OVER) return;
      const moved = y - been[0].y;
      const pace = ((moved / window.innerHeight) * 1000) / since;
      if (moved) goesDown = moved > 0;
      const is = moved >= 0 && isAt();
      // What was filled has to be empty again before it can fill
      const begins = is && pace < PASSES && !line.current.getAnimations().length;
      setCounts((was) => is && (was || begins));
      const under = foot.current.getBoundingClientRect().top - window.innerHeight;
      if (goesDown && pace <= QUICK && under > 0 && under < AHEAD * window.innerHeight && isFree()) act.current?.();
    };
    let often = null;
    const watch = new IntersectionObserver(([{ isIntersecting }]) => {
      clearInterval(often);
      been = [];
      if (isIntersecting) often = setInterval(see, OFTEN);
      else setCounts(false);
    }, { root: document, rootMargin: `0px 0px ${(AHEAD + 1) * 100}% 0px` });
    watch.observe(foot.current);
    const leaves = () => document.hidden && setCounts(false);
    document.addEventListener('visibilitychange', leaves);
    return () => {
      clearInterval(often);
      watch.disconnect();
      document.removeEventListener('visibilitychange', leaves);
    };
    // What isAt asks is all in refs
  }, [isOn, foot]); // eslint-disable-line react-hooks/exhaustive-deps

  const waits = (e) => {
    if (!press.current.contains(e.target)) busy.current = Math.max(busy.current, performance.now() + HAND);
  };
  return {
    counts,
    press,
    line: {
      ref: line,
      onTransitionEnd: () => {
        if (!counts) return;
        if (isAt()) opens();
        setCounts(false);
      },
    },
    hand: {
      onPointerDown: waits,
      // As the page goes by under a hand that rests, that is told as a move too
      onPointerMove: (e) => (e.movementX || e.movementY) && waits(e),
      onFocus: (e) => e.target.matches(':focus-visible') && (busy.current = Infinity),
      onBlur: () => (busy.current = 0),
    },
  };
}

const headerHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;

/** The page is seen, and nothing moves on it or lies over it. */
const isFree = () => !document.hidden && !isPassing() && !liesOver();

/** A film plays there, or is held: it is what one looks at. */
function hasFilmInSight(list) {
  const film = list.querySelector('iframe')?.getBoundingClientRect();
  return Boolean(film) && film.bottom > headerHeight() && film.top < window.innerHeight;
}
