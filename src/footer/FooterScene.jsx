import { useLayoutEffect, useRef, useState } from 'react';
import half1440 from '#assets/paintings/footer-painting-half-1440.avif?url';
import half1800 from '#assets/paintings/footer-painting-half-1800.avif?url';
import whole1440 from '#assets/paintings/footer-painting-1440.avif?url';
import whole2880 from '#assets/paintings/footer-painting-2880.avif?url';
import whole3600 from '#assets/paintings/footer-painting-3600.avif?url';
import grainHalf1440 from '#assets/paintings/footer-grain-half-1440.webp?url';
import grainHalf1680 from '#assets/paintings/footer-grain-half-1680.webp?url';
import grain1440 from '#assets/paintings/footer-grain-1440.webp?url';
import grain2880 from '#assets/paintings/footer-grain-2880.webp?url';
import grain3360 from '#assets/paintings/footer-grain-3360.webp?url';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import './footer-scene.css';

/** From the bottom: the painting, then the grain of its paper with the darkest strokes. half: what a phone sees of it, round the hall */
const LAYERS = [
  { half: `${half1440} 1440w, ${half1800} 1800w`, whole: `${whole1440} 1440w, ${whole2880} 2880w, ${whole3600} 3600w`, src: whole2880 },
  { half: `${grainHalf1440} 1440w, ${grainHalf1680} 1680w`, whole: `${grain1440} 1440w, ${grain2880} 2880w, ${grain3360} 3360w`, src: grain2880 },
];

/**
 * The painting at the page's foot, the ashram's valley. It is a drawing of thousands of strokes, sent as pictures of it, in two layers
 * (assets/paintings/pictures.mjs says why); the browser fetches them as the footer nears, at the latest as its script begins
 * (NEAR), for Safari waits until they are almost in sight. It comes up by its light once both are there.
 * Decorative: it says nothing the footer's words don't.
 */
export function FooterScene({ className }) {
  const ref = useRef(null);
  const isNear = useHydrated();
  const isComing = useComing(ref);
  return (
    <div ref={ref} className={cx('footer-scene', isComing && 'is-coming', className)} aria-hidden="true">
      {LAYERS.map(({ half, whole, src }) => (
        <picture key={src} className="footer-scene__layer">
          {/* 720px is as far as the half reaches at the painting's lowest height, 420px */}
          <source media="(max-width: 720px)" srcSet={half} sizes="720px" width="1800" height="1049" />
          <img
            className="footer-scene__picture"
            loading={isNear ? 'eager' : 'lazy'}
            src={src}
            srcSet={whole}
            sizes="max(1440px, 100vw)"
            width="3600"
            height="1049"
            alt=""
            decoding="async"
          />
        </picture>
      ))}
    </div>
  );
}

/** Whether some of its pictures are still on their way */
function useComing(ref) {
  const [isComing, setComing] = useState(false);
  useLayoutEffect(() => {
    const late = [...ref.current.querySelectorAll('img')].filter((image) => !image.complete);
    if (!late.length) return undefined;
    setComing(true);
    let isHere = true;
    Promise.allSettled(late.map((image) => image.decode())).then(() => isHere && setComing(false));
    return () => { isHere = false; };
  }, [ref]);
  return isComing;
}
