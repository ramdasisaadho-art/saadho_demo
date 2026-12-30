import { useLayoutEffect } from 'react';

const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const mix = (a, b, t) => a + (b - a) * t;
// Slow at both ends, as a breath is
const soft = (t) => t * t * t * (t * (t * 6 - 15) + 10);
// How far up a tall window's photograph may be lifted, in parts of the window
const LIFT = 0.24;
// The first screen's words have gone by here, and the photograph begins to draw in a little before
const WORDS_GONE = 0.2;
const BEGINS = 0.12;

/*
  useComingToRest: the photograph of the first screen draws in, as one scrolls, and comes to rest on the paper as the picture of the section after it.

    root     the page: it is told `is-live`, `is-gone` once the first screen's words have gone, and how far it is
             (--rest-out: the first screen's words, 1 to 0; --rest-in: the section's words, 0 to 1)
    slot     where the picture rests, in the section
    frame    the picture: at the top of the page it is as large as the window, and lies over it
    view     a box as large as the window inside it, kept at its true size whatever the frame's
    shade    what makes the first screen's words readable: it goes with them
    pictures [{ el, width, height, wide, tall, near, heart, share }]: each photograph, and what of it stands in the middle (pictures.js)
    on       false for reduced motion: nothing travels, the picture rests in its place and the first screen has its own photograph

  How far it is follows the scroll alone: 0 at the top, 1 when the picture's resting place is in the middle of the window. Only transforms and opacity are written.
*/
export function useComingToRest({ root, slot, frame, view, shade, pictures, on }) {
  useLayoutEffect(() => {
    if (!on) return undefined;
    const page = root.current;
    let request = 0;
    let at = {};

    const draw = () => {
      request = 0;
      const { vw, vh, fw, fh, x, y, wide, cover } = at;
      const p = clamp(window.scrollY / Math.max(1, y - vh * 0.52));
      const nearly = soft(clamp((p - BEGINS) / (1 - BEGINS)));
      // Within a pixel or two of its place it is there: a frame a hair larger than itself is drawn with a seam at its edge
      const m = (wide - 1) * (1 - nearly) * Math.max(fw, fh) < 3 ? 1 : nearly;
      // Where the picture's middle rests, from the window's
      const restX = x - vw / 2;
      const restY = y - window.scrollY - vh / 2;
      const dx = restX * m;
      const dy = restY * m;
      const s = mix(wide, 1, m);
      frame.current.style.transform = `translate3d(${dx - restX}px, ${dy - restY}px, 0) scale(${s})`;
      view.current.style.transform = `translate(-50%, -50%) scale(${1 / s})`;
      const out = 1 - soft(clamp(p / WORDS_GONE));
      shade.current.style.opacity = out;
      const tall = vh > vw;
      pictures.current.forEach((picture, i) => {
        const { w, h } = cover[i];
        const from = tall ? picture.tall : picture.wide;
        // What of it can be seen round the picture's middle: the frame itself, or the window where that is smaller, and a few pixels more, so that no edge of it shows at a corner
        const ex = Math.min((s * fw) / 2, vw / 2 + Math.abs(dx)) + 6;
        const ey = Math.min((s * fh) / 2, vh / 2 + Math.abs(dy)) + 6;
        // It draws back as the frame closes, never further than it can fill
        const k = Math.max(mix(tall ? 1 : (picture.near ?? 1), fh / (picture.share * h), m), (2 * ex) / w, (2 * ey) / h);
        const rx = ex / k;
        const ry = ey / k;
        const cx = clamp(mix(from[0], picture.heart[0], m) * w, rx, w - rx);
        // On a tall window the photograph may stand higher than it reaches: its foot is under the words there, in the dark, and comes back as they go
        const lift = tall ? (vh * LIFT * out) / k : 0;
        const cy = clamp(mix(from[1], picture.heart[1], m) * h, ry, h - ry + lift);
        picture.el.style.transform = `translate3d(${vw / 2 - cx * k}px, ${vh / 2 - cy * k}px, 0) scale(${k})`;
      });
      page.style.setProperty('--rest-out', out.toFixed(3));
      page.style.setProperty('--rest-in', soft(clamp((p - 0.62) / 0.36)).toFixed(3));
      page.classList.toggle('is-gone', out === 0);
    };

    const measure = () => {
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const box = slot.current.getBoundingClientRect();
      at = {
        vw,
        vh,
        fw: box.width,
        fh: box.height,
        x: box.left + box.width / 2 + window.scrollX,
        y: box.top + box.height / 2 + window.scrollY,
        // Large enough to fill the window, and a little more
        wide: Math.max(vw / box.width, vh / box.height) * 1.02,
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

    const ask = () => {
      request ||= requestAnimationFrame(draw);
    };
    page.classList.add('is-live');
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(page);
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(request);
      sizes.disconnect();
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', measure);
      page.classList.remove('is-live', 'is-gone');
      page.style.removeProperty('--rest-out');
      page.style.removeProperty('--rest-in');
      for (const el of [frame.current, view.current, shade.current, ...pictures.current.map((picture) => picture.el)]) el?.removeAttribute('style');
    };
  }, [root, slot, frame, view, shade, pictures, on]);
}
