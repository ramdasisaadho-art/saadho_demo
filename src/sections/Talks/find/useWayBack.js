import { useEffect, useState } from 'react';

/** How far up the page is moved before that means the reader is on the way back, and how far down before not, in px. */
const BACK = 60;
const ON = 12;

/** Whether the page was last scrolled up, by more than a hand's unrest. on: whether to look at all */
export function useWayBack(on) {
  const [back, setBack] = useState(false);
  useEffect(() => {
    if (!on) return;
    let isBack = false;
    // The furthest it went the way it is going
    let far = window.scrollY;
    const look = () => {
      // Safari lets the page go past its ends, and brings it back
      const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
      if (isBack ? y - far > ON : far - y > BACK) {
        isBack = !isBack;
        setBack(isBack);
        far = y;
      } else {
        far = isBack ? Math.min(far, y) : Math.max(far, y);
      }
    };
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [on]);
  return back;
}
