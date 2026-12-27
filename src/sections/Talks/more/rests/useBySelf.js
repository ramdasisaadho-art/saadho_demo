import { useEffect, useRef } from 'react';
import { isPassing } from './leaf.js';

/** How often it looks where one is, in ms. */
const OFTEN = 200;
/** How far under the screen the foot may be, in screens, before the next films are brought: further than a wheel that spins freely
    goes in one throw. */
const AHEAD = 8;
/** …and while the page moves: whoever sets out for its very end isn't given a longer page on the way. */
const MOVING = 5;
/** Quicker than this, in screens a second, and for longer than that takes, one is on the way to somewhere: the footer perhaps. */
const QUICK = 3;
/** A sheet, the phone's menu or the theater, open over the page. */
const OVER = 'dialog[open], [role="dialog"]:not([inert])';

/**
 * The talks come by themselves: as long as the foot isn't far under the screen, the next ones are put before it, the next year's
 * as well as the next month's. So nobody sees the foot, and nothing in sight moves. Whoever comes to it all the same, because
 * they were quicker, has it open at once, as at a press.
 * Now and then it looks where one is, and all that could hold it back is asked anew each time; nothing of it is remembered. They
 * don't come while one goes by quickly, while something lies over the page, while what one pressed is still opening, in a tab
 * that isn't seen, or once one has gone on past the foot, so that its beginning is gone or the page's footer fills a third of the
 * screen: that is what one looks at then, and it stays. Nor is it opened from under the keyboard.
 * foot:  a ref to the foot
 * isOn:  they come by themselves;  brings({ inSight }): brings the next ones; inSight: the foot is on the screen
 */
export function useBySelf(foot, { isOn, brings }) {
  const act = useRef(brings);
  useEffect(() => {
    act.current = brings;
  });
  useEffect(() => {
    if (!isOn) return undefined;
    let was = { y: window.scrollY, at: performance.now() };
    const look = () => {
      const is = { y: window.scrollY, at: performance.now() };
      const screen = window.innerHeight;
      const pace = ((Math.abs(is.y - was.y) / screen) * 1000) / (is.at - was.at);
      was = is;
      if (pace > QUICK || document.hidden || isPassing() || document.querySelector(OVER)) return;
      const { top } = foot.current.getBoundingClientRect();
      const isPast = top < 0 || document.querySelector('footer')?.getBoundingClientRect().top < (screen * 2) / 3;
      if (isPast || top > (1 + (pace ? MOVING : AHEAD)) * screen) return;
      const inSight = top < screen;
      // Opened there, it would go away from under the keyboard: whoever has come to the switch or the years with it presses them
      if (!inSight || !foot.current.querySelector(':focus-visible')) act.current({ inSight });
    };
    const often = setInterval(look, OFTEN);
    return () => clearInterval(often);
  }, [isOn, foot]);
}
