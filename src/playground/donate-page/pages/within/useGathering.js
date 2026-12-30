import { useLayoutEffect } from 'react';

const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const mix = (a, b, t) => a + (b - a) * t;
// Slow at both ends, as a breath is
// How far up a tall window's photograph may be lifted, in parts of the window
const LIFT = 0.24;
const soft = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/*
  useGathering: the photograph of the first screen gathers into the circle of the section after it, as one scrolls.

    root     the page: it is told `is-live`, and how far the gathering is (--within-in, the section's words; --within-ring, the ring)
    slot     where the circle rests, in the section
    disc     the circle: at the top of the page it is as large as the window, and lies over it
    view     a box as large as the window inside it, kept at its true size whatever the circle's
    shade    what makes the first screen's words readable: it goes as the circle closes
    pictures [{ el, width, height, wide, tall, near, heart, share }]: each photograph, and what of it stands in the middle (pictures.js)
    on       false for reduced motion: nothing travels, the circle rests in its place and the first screen has its own photograph

  How far it is follows the scroll alone: 0 at the top, 1 when the circle's resting place is just below the middle of the window. Only transforms and opacity are written.
*/
export function useGathering({ root, slot, disc, view, shade, pictures, on }) {
  useLayoutEffect(() => {
    if (!on) return undefined;
    const page = root.current;
    let frame = 0;
    let at = {};

    const measure = () => {
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const box = slot.current.getBoundingClientRect();
      const size = box.width;
      at = {
        vw,
        vh,
        size,
        x: box.left + size / 2 + window.scrollX,
        y: box.top + size / 2 + window.scrollY,
        // As large as the window's diagonal, and a little more
        wide: (Math.hypot(vw, vh) / size) * 1.02,
        cover: pictures.current.map(({ width, height }) => {
          const c = Math.max(vw / width, vh / height);
          return { w: width * c, h: height * c };
        }),
      };
      view.current.style.width = `${vw}px`;
      view.current.style.height = `${vh}px`;
      pictures.current.forEach(({ el }, i) => {
        el.style.width = `${at.cover[i].w}px`;
        el.style.height = `${at.cover[i].h}px`;
      });
      draw();
    };

    const draw = () => {
      frame = 0;
      const { vw, vh, size, x, y, wide, cover } = at;
      const p = clamp(window.scrollY / Math.max(1, y - vh * 0.56));
      const m = soft(p);
      // Where the circle's middle is, from the window's
      const dx = (x - vw / 2) * m;
      const dy = (y - window.scrollY - vh / 2) * m;
      const s = mix(wide, 1, m);
      disc.current.style.transform = `translate3d(${dx - (x - vw / 2)}px, ${dy - (y - window.scrollY - vh / 2)}px, 0) scale(${s})`;
      view.current.style.transform = `translate(-50%, -50%) scale(${1 / s})`;
      shade.current.style.opacity = 1 - clamp(m * 1.6);
      const tall = vh > vw;
      pictures.current.forEach((picture, i) => {
        const { w, h } = cover[i];
        const from = tall ? picture.tall : picture.wide;
        // What of it can be seen round the circle's middle: the circle itself, or the window where that is smaller
        const ex = Math.min((s * size) / 2, vw / 2 + Math.abs(dx));
        const ey = Math.min((s * size) / 2, vh / 2 + Math.abs(dy));
        // It draws back as the circle closes, never further than it can fill
        const k = Math.max(mix(picture.near ?? 1, size / (picture.share * h), m), (2 * ex) / w, (2 * ey) / h);
        const rx = ex / k;
        const ry = ey / k;
        const cx = clamp(mix(from[0], picture.heart[0], m) * w, rx, w - rx);
        // On a tall window the photograph may stand higher than it reaches: its foot is under the words there, in the dark
        const lift = tall ? (vh * LIFT * (1 - m)) / k : 0;
        const cy = clamp(mix(from[1], picture.heart[1], m) * h, ry, h - ry + lift);
        picture.el.style.transform = `translate3d(${vw / 2 - cx * k}px, ${vh / 2 - cy * k}px, 0) scale(${k})`;
      });
      page.style.setProperty('--within-in', soft(clamp((p - 0.6) / 0.38)).toFixed(3));
      page.style.setProperty('--within-ring', soft(clamp((p - 0.8) / 0.2)).toFixed(3));
    };

    const ask = () => {
      frame ||= requestAnimationFrame(draw);
    };
    page.classList.add('is-live');
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(page);
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', measure);
      page.classList.remove('is-live');
      page.style.removeProperty('--within-in');
      page.style.removeProperty('--within-ring');
      for (const el of [disc.current, view.current, shade.current, ...pictures.current.map((p) => p.el)]) el?.removeAttribute('style');
    };
  }, [root, slot, disc, view, shade, pictures, on]);
}
