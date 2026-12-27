import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { watchMarks } from './marksUnder.js';

const never = () => () => {};

/**
 * Whether React has taken the page over in the browser. The page's HTML is built once, for
 * everyone, and React's first drawing must match it, so whatever only the browser knows (the
 * time, the reader's time zone or language, what they left on their last visit) is left out until
 * this turns true, a moment after.
 */
export function useHydrated() {
  return useSyncExternalStore(never, () => true, () => false);
}

/** Whether a media query matches right now, kept up to date as the window changes. In the built
    HTML, where there is no window, it doesn't: the browser corrects it before the first paint
    that matters (React's, as it takes the page over). */
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

/** Whether someone has asked for reduced motion, as it is drawn (for script that is run by a press: prefersReducedMotion, motion.js). */
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** Current time, refreshed every `intervalMs`. Slow on purpose: no ticking seconds. */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

// The most of an element that must show before it counts as arrived
const ARRIVE_AT_MOST = 0.2;

/**
 * Whether the element in `ref` has come into view. Once it has, it stays true: things
 * that arrive (an emblem painting itself on, a photo's colour blooming) arrive once.
 * `amount`: how much of it must be showing, 0–1, up to a fifth of it: things arrive as they
 * come on screen, not once the reader has scrolled past most of them (a tall figure would
 * otherwise wait for more of itself than the screen can show).
 */
export function useInView(ref, amount = 0.3) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -4% 0px', threshold: Math.min(amount, ARRIVE_AT_MOST) },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, inView, amount]);
  return inView;
}

// How far above the screen a focus region reaches: further than any page, so an item that
// has scrolled off the top (however fast) still counts as passed
const ABOVE_ANY_PAGE = 1000000;

/**
 * How far the reader has come through a list: how many of its items have crossed a focus
 * line across the screen (their top at or above it), so the steps of a walk (useWalk) are drawn as the reader passes them.
 *
 * itemsRef: a ref holding the items' elements, in order (as they are when it starts).
 * line():   the line's distance from the top of the screen, in px. Measured when it starts
 *           and whenever the window changes size (keep it stable, with useCallback).
 * Returns the count (0 until the first item crosses).
 *
 * Nothing is measured while scrolling: an IntersectionObserver watches the region above the
 * line, and an item has crossed exactly while it is in that region.
 */
export function useFocusCount(itemsRef, line) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const items = itemsRef.current.filter(Boolean);
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      setCount(items.length);
      return;
    }
    const crossed = new Set();
    let io = null;
    const watch = () => {
      io?.disconnect();
      crossed.clear();
      const below = Math.max(0, window.innerHeight - line());
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) crossed.add(e.target);
            else crossed.delete(e.target);
          }
          setCount(crossed.size);
        },
        { rootMargin: `${ABOVE_ANY_PAGE}px 0px ${-below}px 0px` },
      );
      items.forEach((el) => io.observe(el));
    };
    watch();
    window.addEventListener('resize', watch);
    return () => {
      window.removeEventListener('resize', watch);
      io.disconnect();
    };
  }, [itemsRef, line]);
  return count;
}

/**
 * Whether the reading has once reached an element: its top has come up past a line `at` of
 * the way down the screen (0–1; useFocusCount). Once it has, it stays true, so what was lit
 * or drawn there (a lamp, a signature's strokes) stays so if the reader goes back up.
 *
 * itemsRef: a ref holding the element as the first of a list, as useFocusCount takes.
 */
export function useReadTo(itemsRef, at) {
  const line = useCallback(() => window.innerHeight * at, [at]);
  const crossed = useFocusCount(itemsRef, line) > 0;
  const [reached, setReached] = useState(false);
  if (crossed && !reached) setReached(true);
  return reached;
}

/* ---------- Arriving, once, on the way down ----------
   Things that arrive (a painting coming up, a line coming into ink, a thread painted down)
   arrive as the reader scrolls down to them, once, however fast they scroll. What the reader
   did not see coming is shown as it is: anything already passed above the screen (the page
   opened below it, a jump went by it) and anything reached in a leap (a jump to a section, the
   page reopening part way down). So going back up, or landing anywhere, shows everything
   plainly. Such a thing is marked data-arrived="still", and base.css shows it without its
   transition. The hooks give that as `mark`, only until it has been drawn: whoever touches the
   thing later finds it moving as ever. */

// A leap is the page jumping, not being scrolled: one step of more than a screen. Scrolling,
// however brisk (a trackpad's fling on a 120Hz screen moves a little every 8ms), never is: so
// speed is not a test, only the size of a single step. An arrival a moment after the jump
// still counts as part of it (the observers report a frame or two later)
const LEAP_HOLD_MS = 250;

// The page's last scroll position, and when it last leapt (null until watched)
let leap = null;

/** Starts watching the page's scroll for leaps, once, from a hook's first effect; a page
    found part way down there was opened there, which is a leap. */
function watchLeaps() {
  if (leap) return;
  leap = { y: window.scrollY, at: window.scrollY > 0 ? performance.now() : -Infinity };
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      if (Math.abs(y - leap.y) > window.innerHeight) leap.at = performance.now();
      leap.y = y;
    },
    { passive: true },
  );
}

/** Whether the page has just leapt, rather than been read down. */
const leaping = () => performance.now() - leap.at < LEAP_HOLD_MS;

/** Whether an element lies wholly above the screen: passed. */
const above = (el) => el.getBoundingClientRect().bottom <= 0;

const NOT_YET = { arrived: false, still: false };

/** How many of so many things have been drawn: they have stood for two frames. */
function useDrawn(count) {
  const [drawn, setDrawn] = useState(0);
  useEffect(() => {
    if (count <= drawn) return undefined;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setDrawn(count));
    });
    return () => cancelAnimationFrame(frame);
  }, [count, drawn]);
  return drawn;
}

/**
 * Whether the element in `ref` has arrived, as useInView's (once it has, it stays so), and
 * whether it arrived unseen (`still`): passed above the screen before it came into view, or
 * reached in a leap, so it is shown at once, without its motion (data-arrived="still").
 * `amount`: as useInView's.
 * Returns { arrived, still, mark }. still: it came unseen, for as long as the page is open;
 * mark: what to write as its data-arrived: 'still' until it has been drawn so, then nothing.
 */
export function useArrival(ref, amount = 0.3) {
  const [state, setState] = useState(NOT_YET);
  useEffect(() => {
    const el = ref.current;
    if (!el || state.arrived) return;
    watchLeaps();
    if (!('IntersectionObserver' in window)) {
      setState({ arrived: true, still: true });
      return;
    }
    const done = (still) => {
      setState({ arrived: true, still });
      seen.disconnect();
      passed.disconnect();
    };
    // Coming into view: seen, unless in a leap
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && done(leaping()), {
      rootMargin: '0px 0px -4% 0px',
      threshold: Math.min(amount, ARRIVE_AT_MOST),
    });
    // Gone by above the screen without coming into view
    const passed = new IntersectionObserver(([e]) => e.isIntersecting && above(el) && done(true), {
      rootMargin: `${ABOVE_ANY_PAGE}px 0px -100% 0px`,
      threshold: 1,
    });
    seen.observe(el);
    passed.observe(el);
    return () => {
      seen.disconnect();
      passed.disconnect();
    };
  }, [ref, state.arrived, amount]);
  const isDrawn = useDrawn(state.still ? 1 : 0) > 0;
  return { ...state, mark: state.still && !isDrawn ? 'still' : undefined };
}

// Where an item of a list counts as reached: low on the screen, as it comes up to be read
const REACH_LINE = 0.85;

/** How many of a list's items have been reached: have come up past a line low on the screen (useFocusCount). */
export function useReachCount(itemsRef) {
  const line = useCallback(() => window.innerHeight * REACH_LINE, []);
  return useFocusCount(itemsRef, line);
}

/**
 * How far the reader has come down a list, as useWalk counts it (an item is reached as it
 * comes up past a line low on the screen, and stays reached), and how each item came:
 * `still[i]` when item i was reached unseen (already above the screen, or in a leap), so it
 * is shown at once; the others arrive in sight, and those arriving together come one after
 * another: `from` is the first of the latest to arrive in sight, so item i waits
 * (i - from) paces (the parent's CSS: max(0, var(--i) - var(--from))).
 *
 * itemsRef: a ref holding the items' elements, in order.
 * Returns { reached, from, still, mark }. mark(i): what to write as item i's data-arrived (useArrival)
 */
export function useArrivals(itemsRef) {
  const count = useReachCount(itemsRef);
  const [state, setState] = useState({ reached: 0, from: 0, still: [] });
  useEffect(watchLeaps, []);
  // Before paint, so an item reached unseen is never drawn for a frame on its way in
  useLayoutEffect(() => {
    if (count <= state.reached) return;
    watchLeaps();
    const leapt = leaping();
    const still = state.still.slice();
    let from = count;
    for (let i = state.reached; i < count; i++) {
      const el = itemsRef.current[i];
      still[i] = leapt || !el || above(el);
      if (!still[i] && from === count) from = i;
    }
    setState({ reached: count, from, still });
  }, [count, state, itemsRef]);
  const drawn = useDrawn(state.still.lastIndexOf(true) + 1);
  return { ...state, mark: (i) => (state.still[i] && i >= drawn ? 'still' : undefined) };
}

/** Something lies over the whole page and hears the keys for itself: a sheet, or a film in the theater. */
export const isCovered = () => Boolean(document.querySelector('dialog:modal, [data-lifted][popover]'));

/** Escape, wherever the keyboard is: Safari doesn't give it to a word that was clicked. What lies over the page takes it for itself. */
export function useEscape(on, act) {
  const escape = useEffectEvent(act);
  useEffect(() => {
    if (!on) return undefined;
    const press = (e) => e.key === 'Escape' && !e.defaultPrevented && !isCovered() && escape();
    document.addEventListener('keydown', press);
    return () => document.removeEventListener('keydown', press);
  }, [on]);
}

/**
 * Closes what is open as one leaves it: by a press elsewhere, by the keyboard going on to something else, and on Escape
 * wherever the keyboard is. A sheet that opens over it (a dialog) is no leaving.
 * ref: its element, with what opens it;  leave(by): 'press', 'key' (Escape) or 'focus'
 *
 *   useLeave(whole, isOpen, (by) => close(by === 'key'));
 */
export function useLeave(ref, isOpen, leave) {
  useEscape(isOpen, () => leave('key'));
  const left = useEffectEvent(leave);
  useEffect(() => {
    if (!isOpen) return undefined;
    const within = ref.current;
    const isElsewhere = (el) => el instanceof Element && !within.contains(el) && !el.closest('dialog');
    const press = (e) => isElsewhere(e.target) && left('press');
    const goOn = (e) => isElsewhere(e.relatedTarget) && left('focus');
    document.addEventListener('pointerdown', press);
    within.addEventListener('focusout', goOn);
    return () => {
      document.removeEventListener('pointerdown', press);
      within.removeEventListener('focusout', goOn);
    };
  }, [ref, isOpen]);
}

/**
 * A button, and what it opens beside it, which closes as one leaves it (useLeave). If the keyboard is in it as it closes,
 * it goes back to the button.
 *
 *   const { whole, button, isOpen, turn, close } = useOpens();
 *   <div ref={whole}>
 *     <button ref={button} aria-expanded={isOpen} aria-controls={id} onClick={turn}>…</button>
 *     <div id={id} hidden={!isOpen}>…</div>
 *   </div>
 */
export function useOpens() {
  const [isOpen, setOpen] = useState(false);
  const whole = useRef(null);
  const button = useRef(null);
  const close = useCallback(() => {
    if (whole.current?.contains(document.activeElement)) button.current.focus({ preventScroll: true });
    setOpen(false);
  }, []);
  useLeave(whole, isOpen, close);
  return { whole, button, isOpen, turn: () => setOpen(!isOpen), close };
}

/** The same as useLeave, for those who have not moved to it yet. It also closes by a press in a dialog over it, and by the Escape that is meant for that. */
export function useDismiss(ref, open, onClose) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && onClose();
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [ref, open, onClose]);
}

/** Locks page scroll while `locked` is true (drawers, full-screen menus). */
export function useScrollLock(locked) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [locked]);
}

/**
 * What the header sits over: 'dark' while anything marked data-nav="dark" (lib/marksUnder.js)
 * crosses a line `offset` px from the top of the screen, else 'light'.
 */
export function useSurfaceUnder(offset = 40) {
  const [surface, setSurface] = useState('light');
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const marks = watchMarks({
      kinds: ['dark'],
      places: () => [{ x: 0, y: offset, width: document.documentElement.clientWidth }],
      tell: ([under]) => setSurface(under.size ? 'dark' : 'light'),
    });
    window.addEventListener('resize', marks.again);
    return () => {
      window.removeEventListener('resize', marks.again);
      marks.stop();
    };
  }, [offset]);
  return surface;
}

/**
 * True once the page scrolls past `enter` px; false again only above `leave` px.
 * The gap (hysteresis) keeps the header from flickering at the threshold.
 * It reads only the scroll offset, which costs nothing (no layout), so it simply listens.
 */
export function useScrollState(enter = 80, leave = 32) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      setOn((prev) => (prev ? y > leave : y > enter));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [enter, leave]);
  return on;
}
