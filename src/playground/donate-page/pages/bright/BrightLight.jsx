import { createContext, use, useEffect, useRef, useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { useArrival } from '#lib/hooks.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';
import { cx } from '#lib/cx.js';
import { layOut, paint } from './lightPainter.js';
import './bright-light.css';

/** In which way the light paints, on the whole page: 'brush' | 'drawn' (light.glsl.js) */
export const BrightWay = createContext('brush');

/** So far below the screen a picture is made ready */
const AHEAD = '900px';

const COLOURS = { paper: '--paper', gold: '--pigment-gold', pale: '--cream-light', umber: '--pigment-umber' };

/**
 * A photograph that light paints onto the paper. Its place is there from the first, in a quiet sand; once more than a third of it is in view, on the
 * way down, the light comes, once. What was passed or leapt to is simply there. Its white is the page's own paper (bright-light.css).
 *
 * from:   the side the light comes from: 'left' | 'right'
 * lit:    the parent says when, instead of its place on the screen
 * first:  the page's first picture, fetched before all else
 * onLit:  told once, as the light begins
 * The parent sizes it, and says which part is seen where it is cut: --px, --py, 0 to 1.
 */
export function BrightLight({ picture, from = 'left', lit, first = false, onLit, className, children }) {
  const way = use(BrightWay);
  const box = useRef(null);
  const line = useRef(null);
  const canvas = useRef(null);
  const sheet = useRef(null);
  const { arrived, still, mark } = useArrival(line, 0);
  const [isThere, setThere] = useState(false);
  // 'waits' → 'comes', while it is painted → 'painted'; or at once 'lit', where nothing is to be painted
  const [state, setState] = useState('waits');
  const isTime = (lit ?? arrived) && isThere;

  // Made ready as it nears: loaded, and laid out for the light
  useEffect(() => {
    let isHere = true;
    const img = box.current.querySelector('img');
    const ready = async () => {
      const width = Math.max(box.current.offsetWidth, box.current.offsetHeight * (picture.width / picture.height)) * Math.min(window.devicePixelRatio, 2);
      const laid = prefersReducedMotion() ? await img.decode() : await layOut(img, { width, way });
      if (!isHere) return laid?.lift();
      sheet.current = laid;
      return setThere(true);
    };
    const near = new IntersectionObserver(
      ([seen]) => {
        if (!seen.isIntersecting) return;
        near.disconnect();
        // One that can't be loaded, or painted, must not hold anything back
        ready().catch(() => isHere && setThere(true));
      },
      { rootMargin: AHEAD },
    );
    near.observe(box.current);
    return () => {
      isHere = false;
      near.disconnect();
      sheet.current?.lift();
      sheet.current = null;
    };
  }, [picture, way]);

  useEffect(() => {
    if (!isTime) return undefined;
    onLit?.();
    if (still || !sheet.current) return void setState('lit');
    setState('comes');
    const css = getComputedStyle(box.current);
    const stop = paint(sheet.current, {
      canvas: canvas.current,
      place: ['--px', '--py'].map((name) => parseFloat(css.getPropertyValue(name)) || 0),
      side: from,
      colours: { ground: css.backgroundColor, ...Object.fromEntries(Object.entries(COLOURS).map(([key, name]) => [key, css.getPropertyValue(name)])) },
      pace: paceOf(box.current, '--bright-light'),
      onDone: () => setState('painted'),
    });
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTime]);

  return (
    <div ref={box} className={cx('bright-light', `is-${state}`, className)} data-arrived={lit === undefined ? mark : undefined}>
      <div className="bright-light__print">
        <Photo photo={picture} eager={first} fetchPriority={first ? 'high' : undefined} className="bright-light__photo" />
      </div>
      {(state === 'waits' || state === 'comes') && <canvas ref={canvas} className="bright-light__canvas" aria-hidden="true" />}
      {children}
      <span ref={line} className="bright-light__line" />
    </div>
  );
}
