import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { comesUp, ms, prefersReducedMotion, token } from '#lib/motion.js';

/** A paused film stays until its reader has gone on by so much of the window. */
const GONE_ON = 0.5;
/** How far it comes down to its place, in px, where one had scrolled past it. */
const COMES = 24;

const OUT_OF_SIGHT = { opacity: 0, translate: `0 calc(${-COMES}px * var(--motion))` };
const IN_SIGHT = { opacity: 1, translate: '0 0' };

/**
 * The film stays in sight, under the header, while it plays: the page goes by beneath it.
 * On the page it is as large as it was laid out, always, so nothing else there ever moves and its player is never laid out
 * again: it is only drawn smaller (--film-scale, talk-page.css). As one scrolls its foot goes up with the words right under
 * it, until it is as small as it gets (--film-low); from there they go by beneath it. So the scroll itself draws it.
 *
 * It begins to stay as it is asked to play, wherever on the page one is. Paused, it stays as long as its reader does, who
 * may have stopped it to think or to read a line again, and wants it at hand; it goes once they have gone on by half a
 * window. At its end it goes.
 *
 * place:  ref to its place on the page, `sticky` while it stays;  screen: ref to what is drawn smaller in it
 * under:  ref to what comes right under it on the page
 * film:   { isOn, isPlaying, isWaiting }
 * Returns { film, isLow }: `home`, `stays` or `leaves` (it is on its way out); isLow: it is as small as it gets.
 * On the page itself it keeps --film-h, how high the film is laid out.
 * What a design lifts over the page (data-lifted on the screen: useEvening.js) is left alone; it is told by the event
 * `filmrests` that the place it comes back to has changed.
 * Reduced motion: it doesn't shrink on the way. It goes by with the page until no more of it is seen than of the small one,
 * which is then there in its place.
 */
export function useStayingFilm({ place, screen, under }, { isOn, isPlaying, isWaiting }) {
  const [film, set] = useState('home');
  const [isLow, setLow] = useState(false);
  const now = useRef({ film: 'home', from: null, moves: [] });

  // As the film begins to stay it comes down the page to one who has scrolled. Safari would take it for what is being read, and move all the page after it
  useLayoutEffect(() => {
    place.current.style.overflowAnchor = 'none';
  }, [place]);

  /** How high the film is just now, as its place on the page and the scroll say, and what that makes of it. */
  const draw = useCallback(() => {
    const { film, high, low, top } = now.current;
    if (film === 'home') return;
    const room = under.current.getBoundingClientRect().top - top;
    const isLow = room <= low;
    const height = isLow ? low : prefersReducedMotion() ? high : Math.min(high, room);
    place.current.style.setProperty('--film-scale', height / high);
    setLow(isLow);
  }, [place, under]);

  const measure = useCallback(() => {
    const high = screen.current.offsetHeight;
    const page = place.current.parentElement;
    page.style.setProperty('--film-h', `${high}px`);
    const low = parseFloat(getComputedStyle(place.current, '::before').height) || high;
    Object.assign(now.current, { high, low: Math.min(low, high), top: parseFloat(getComputedStyle(place.current).scrollMarginTop) });
    draw();
  }, [place, screen, draw]);

  /** Another state, and the film goes there from where it is seen. */
  const become = useCallback(
    (next) => {
      const at = now.current;
      if (at.film === next) return;
      // Gone from sight, it is home at once
      at.from = at.film === 'leaves' && next === 'home' ? null : screen.current.getBoundingClientRect();
      at.film = next;
      set(next);
    },
    [screen],
  );

  useLayoutEffect(() => {
    const at = now.current;
    const { from } = at;
    at.from = null;
    at.moves.forEach((one) => one.cancel());
    at.moves = [];
    if (film === 'home') {
      place.current.style.removeProperty('--film-scale');
      setLow(false);
    } else measure();
    const el = screen.current;
    if (!from || el.hasAttribute('data-lifted')) {
      el.dispatchEvent(new Event('filmrests'));
      return;
    }
    const soft = { duration: ms('--dur-slow'), easing: token('--ease-tone') };
    if (film === 'leaves') {
      const gone = place.current.animate([IN_SIGHT, OUT_OF_SIGHT], { ...soft, fill: 'forwards' });
      gone.finished.then(() => become('home'), () => {});
      at.moves = [gone];
      return;
    }
    const to = el.getBoundingClientRect();
    const wasSeen = from.bottom > at.top && from.top < window.innerHeight;
    if (!wasSeen) {
      if (film === 'stays') at.moves = [place.current.animate([OUT_OF_SIGHT, IN_SIGHT], { ...soft, easing: token('--ease') })];
      return;
    }
    if (Math.abs(from.width - to.width) < 1 && Math.abs(from.top - to.top) < 1) return;
    // From where it was seen to where it is now, in the same drawing: its scale lies over this
    const scale = to.width / el.offsetWidth;
    const start = `translate(${(from.left + from.width / 2 - to.left - to.width / 2) / scale}px, ${(from.top - to.top) / scale}px) scale(${from.width / to.width})`;
    at.moves = prefersReducedMotion()
      ? [comesUp(el)]
      : [el.animate({ transform: [start, 'none'] }, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') })];
    if (film === 'stays') at.moves.push(place.current.animate({ opacity: [0, 1] }, { ...soft, pseudoElement: '::before' }));
  }, [film, place, screen, measure, become]);

  useLayoutEffect(() => {
    if (now.current.film === 'stays' && prefersReducedMotion()) comesUp(screen.current);
  }, [isLow, screen]);

  const runs = isOn && (isPlaying || isWaiting);
  useEffect(() => {
    if (runs) return become('stays');
    if (now.current.film !== 'stays') return;
    const isLifted = () => screen.current.hasAttribute('data-lifted');
    // Where its own place on the page is in sight, or a design has it, it needs no way out
    const go = () => become(isLifted() || under.current.getBoundingClientRect().top > now.current.top ? 'home' : 'leaves');
    if (!isOn) return go();
    const paused = window.scrollY;
    const scrolled = () => {
      if (isLifted() || Math.abs(window.scrollY - paused) < window.innerHeight * GONE_ON) return;
      window.removeEventListener('scroll', scrolled);
      go();
    };
    window.addEventListener('scroll', scrolled, { passive: true });
    return () => window.removeEventListener('scroll', scrolled);
  }, [runs, isOn, become, screen, under]);

  // Its size on the page, whatever changes that
  useEffect(() => {
    const seen = new ResizeObserver(measure);
    seen.observe(screen.current);
    window.addEventListener('resize', measure);
    return () => {
      seen.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [screen, measure]);

  useEffect(() => {
    if (film === 'home') return;
    window.addEventListener('scroll', draw, { passive: true });
    return () => window.removeEventListener('scroll', draw);
  }, [film, draw]);

  // What the keyboard comes to isn't left behind the film, nor where the words fade under it
  useEffect(() => {
    if (film !== 'stays') return;
    const { style } = document.documentElement;
    style.scrollPaddingTop = `${now.current.top + now.current.low + 40}px`;
    return () => (style.scrollPaddingTop = '');
  }, [film]);

  return { film, isLow };
}
