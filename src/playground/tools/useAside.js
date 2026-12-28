import { useEffect, useState } from 'react';

/** So far down in one go, and it steps aside; so little up, and it is back (px); so long after the page has stopped (ms). */
const DOWN = 24;
const UP = 6;
const RESTS = 900;

/** Whether what lies over a page is to step aside: while one scrolls down in `win`, until one scrolls up or stops. */
export function useAside(win) {
  const [isAside, setAside] = useState(false);
  useEffect(() => {
    setAside(false);
    if (!win) return undefined;
    let from = win.scrollY;
    let last = from;
    let timer = 0;
    const back = () => {
      from = win.scrollY;
      setAside(false);
    };
    const look = () => {
      const now = win.scrollY;
      // Turned round: counted from there
      if (now < last !== last < from) from = last;
      last = now;
      if (now > from + DOWN) setAside(true);
      if (now < from - UP) setAside(false);
      clearTimeout(timer);
      timer = setTimeout(back, RESTS);
    };
    win.addEventListener('scroll', look, { passive: true });
    return () => {
      clearTimeout(timer);
      win.removeEventListener('scroll', look);
    };
  }, [win]);
  return isAside;
}
