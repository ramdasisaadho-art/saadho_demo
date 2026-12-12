import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

/** Whether a media query matches right now, kept up to date as the window changes. */
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

/** Current time, refreshed every `intervalMs`. Slow on purpose: no ticking seconds. */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Adds `is-in` to `.reveal` elements inside the returned ref as they enter the viewport. */
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = root.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}

/**
 * Whether the element in `ref` has come into view. Once it has, it stays true: things
 * that arrive (an emblem painting itself on, a photo's colour blooming) arrive once.
 * `amount`: how much of it must be showing, 0–1.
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
      { rootMargin: '0px 0px -8% 0px', threshold: amount },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, inView, amount]);
  return inView;
}

/** Closes something on Escape and on a click outside `ref`. */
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
 * What a floating bar sits over: 'dark' when a section marked data-nav="dark"
 * (photo hero, dark sections, footer) is under the probe line, else 'light'.
 * The probe is `offset` px from the top edge, or from the bottom edge.
 */
export function useSurfaceUnder(offset = 40, edge = 'top') {
  const [surface, setSurface] = useState('light');
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const probeY = edge === 'top' ? offset : window.innerHeight - offset;
      let dark = false;
      for (const el of document.querySelectorAll('[data-nav="dark"]')) {
        const r = el.getBoundingClientRect();
        if (r.top <= probeY && r.bottom > probeY) {
          dark = true;
          break;
        }
      }
      setSurface(dark ? 'dark' : 'light');
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(raf);
    };
  }, [offset, edge]);
  return surface;
}

/**
 * True once the page scrolls past `enter` px; false again only above `leave` px.
 * The gap (hysteresis) keeps the header from flickering at the threshold.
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
