import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { HandsView } from './HandsView.jsx';
import { TREE } from './photos.js';
import bare from './tree-bare.webp?url';
import bell from './tree-bell.webp?url';
import bellSmall from './tree-bell-small.webp?url';
import drum from './tree-drum.webp?url';
import './hands-swing.css';

/** What hangs in the tree, cut out where it hangs (hands-swing.css). Each swings in its own time, in seconds, and as far as it goes, in degrees; a minus: first to the other side. */
const THINGS = [
  { name: 'bell', src: bell, takes: 2.5, goes: 3.6 },
  { name: 'bell-small', src: bellSmall, takes: 1.6, goes: -7 },
  { name: 'drum', src: drum, takes: 1.9, goes: 5.5 },
];
/** So quick the page goes by, in px a second, when they hang as far to the side as they go. */
const QUICK = 1100;
/** They come to rest after about so long, in seconds. */
const RESTS = 2.4;

/**
 * He ties a bell to the tree, and what hangs there already swings as one goes by: the page's own scrolling is the wind in it, and as one stays it comes slowly to rest.
 * (tree-bare.webp is what is behind each of them.)
 */
export function HandsSwing({ className }) {
  const view = useRef(null);
  const hung = useRef([]);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const at = THINGS.map(() => ({ far: 0, pace: 0 }));
    let frame = 0;
    let isSeen = false;
    let then = 0;
    let page = 0;
    let wind = 0;
    const step = (time) => {
      const gone = Math.min(0.034, (time - then) / 1000 || 0.016);
      then = time;
      const goes = (window.scrollY - page) / gone;
      page = window.scrollY;
      wind += (Math.max(-1, Math.min(1, goes / QUICK)) - wind) * Math.min(1, gone * 14);
      let isStill = Math.abs(wind) < 0.004;
      at.forEach((it, i) => {
        const { takes, goes: most } = THINGS[i];
        const pull = (2 * Math.PI) / takes;
        it.pace += ((wind * most - it.far) * pull * pull - (it.pace * 2) / RESTS) * gone;
        it.far += it.pace * gone;
        hung.current[i].style.transform = `rotate(${it.far.toFixed(3)}deg)`;
        isStill &&= Math.abs(it.far) < 0.02 && Math.abs(it.pace) < 0.05;
      });
      frame = isSeen && !isStill ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (!isSeen || frame) return;
      then = performance.now();
      frame = requestAnimationFrame(step);
    };
    const seen = new IntersectionObserver(([entry]) => {
      isSeen = entry.isIntersecting;
      page = window.scrollY;
      wake();
    });
    seen.observe(view.current);
    window.addEventListener('scroll', wake, { passive: true });
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
    };
  }, []);
  return (
    <HandsView ref={view} className={className} photo={TREE} sizes="(min-width: 861px) 80vw, 150vw">
      <img className="hands-swing hands-swing--bare" src={bare} alt="" loading="lazy" draggable="false" />
      {THINGS.map(({ name, src }, i) => (
        <img key={name} ref={(el) => { hung.current[i] = el; }} className={`hands-swing hands-swing--${name}`} src={src} alt="" loading="lazy" draggable="false" />
      ))}
    </HandsView>
  );
}
