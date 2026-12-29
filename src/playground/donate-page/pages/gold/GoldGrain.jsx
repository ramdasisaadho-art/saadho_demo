import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import grain from './grain.webp?url';
import './gold-grain.css';

// How far the grain falls: rounds of its way for each px the page is scrolled
const FALL = 1 / 420;
// It goes on a little after one stops, and comes to rest: how much of its pace is left after a second
const CALM = 0.045;
// At most, in rounds a second: never faster than dust
const FASTEST = 1.5;
// As the page opens it falls once by itself
const OPENING = 0.62;
const STILL = 0.004;

const LAYERS = [0, 1 / 3, 2 / 3];

/**
 * The dust that falls from the hand, over the photograph it was taken from (gold-grain.css says where). grain.webp is the grain of that very
 * dust and nothing else: each speck goes down and outward from the fingers, slowly at first and faster below, as it does when it falls. Three
 * sheets of it come and go in turn, so that it never begins again. It moves only while the page is scrolled, whichever way, and a moment longer.
 * Reduced motion, and without script: it isn't there, and the photograph's own dust hangs still.
 */
export function GoldGrain() {
  const box = useRef(null);

  useEffect(() => {
    const el = box.current;
    if (prefersReducedMotion()) return undefined;
    const layers = [...el.children];
    let pace = OPENING;
    let way = 0;
    let last = null;
    let lastY = window.scrollY;
    let frame = 0;
    let isSeen = false;

    const draw = () => {
      layers.forEach((layer, i) => {
        const at = (way + LAYERS[i]) % 1;
        layer.style.transform = `scale(${(0.84 * 1.5 ** at).toFixed(4)})`;
        layer.style.opacity = (Math.sin(Math.PI * at) ** 2).toFixed(3);
      });
    };
    const step = (now) => {
      const passed = Math.min(0.05, last === null ? 0.016 : (now - last) / 1000);
      last = now;
      way += pace * passed;
      pace *= CALM ** passed;
      draw();
      frame = pace > STILL && isSeen ? requestAnimationFrame(step) : 0;
      if (!frame) last = null;
    };
    const wake = () => {
      if (!frame && isSeen) frame = requestAnimationFrame(step);
    };
    const onScroll = () => {
      const by = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      if (!isSeen) return;
      // What is scrolled is fallen in the end: the pace it needs, to have gone that far when it has come to rest
      pace = Math.min(FASTEST, pace + by * FALL * -Math.log(CALM));
      wake();
    };
    const near = new IntersectionObserver(([e]) => {
      isSeen = e.isIntersecting;
      wake();
    });
    draw();
    near.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      near.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={box} className="dana-gold-grain" aria-hidden="true">
      {LAYERS.map((at) => (
        <img key={at} className="dana-gold-grain__sheet" src={grain} alt="" decoding="async" />
      ))}
    </div>
  );
}
