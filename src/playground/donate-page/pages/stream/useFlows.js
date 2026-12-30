import { useLayoutEffect } from 'react';
import { outlineAt } from './outline.js';

// As many steps from the first outline to the last as make it one soft movement
const STEPS = 60;
// How far the photograph goes along with the window as one scrolls, so that the pouring stays in sight for as long as it flows
const STAYS = 0.6;
// When the words of the first screen have gone, as a share of the way
const GONE = 0.17;

/** Where in its box a photograph that fills it (`object-fit: cover`) has the place where it pours (--pours, a share of its width). */
const across = (img) => {
  const { clientWidth: w, clientHeight: h, naturalWidth: nw, naturalHeight: nh } = img;
  const drawn = Math.max(w, (h * nw) / nh);
  const looks = getComputedStyle(img);
  const at = (w - drawn) * (parseFloat(looks.objectPosition) / 100) + drawn * parseFloat(looks.getPropertyValue('--pours'));
  // (it may be drawn nearer than that)
  const from = parseFloat(looks.transformOrigin);
  return from + (at - from) * new DOMMatrix(looks.transform).a;
};

/**
 * The first screen flows into the giver's picture as one scrolls. Where the picture's place is, is measured, and again whenever anything changes its
 * size; the page's own scrolling then moves it all (a scroll timeline), so it never lags behind and nothing runs while one is still.
 *   sheet   what lies over both parts of the page; its outline changes (outline.js). In it: [data-moves="picture"], which goes along with the window,
 *           [data-moves="goes"], the words and their shade, and [data-giver], the giver's picture, set where its place is
 *   slot    that place, in the section after it
 *   on      false: nothing travels, and the two parts stand under one another. So they do where a browser has no scroll timelines
 * While it can flow, the sheet says data-flows.
 */
export function useFlows({ sheet, slot, on }) {
  useLayoutEffect(() => {
    if (!on || !('ScrollTimeline' in window)) return undefined;
    const el = sheet.current;
    const giver = el.querySelector('[data-giver]');
    let running = [];
    let start = 0;

    const ends = () => {
      running.forEach((one) => one.cancel());
      running = [];
    };

    const lays = () => {
      ends();
      const from = el.getBoundingClientRect();
      const to = slot.current.getBoundingClientRect();
      const page = getComputedStyle(slot.current);
      const melts = parseFloat(page.getPropertyValue('--stream-melts'));
      const place = { width: from.width, height: from.height, left: to.left - from.left, top: to.top - from.top, wide: to.width, high: to.height, round: parseFloat(page.borderTopLeftRadius) };
      // At rest the picture stands in the middle of what the header leaves free of the window, or right under the header
      const header = parseFloat(page.scrollMarginTop);
      const rests = Math.max(header, (window.innerHeight + header - place.high) / 2);
      place.way = place.top - rests;
      // It falls where the first photograph pours, whichever is chosen, and well within the picture it falls on
      place.axis = Math.min(Math.max(across(el.querySelector('img')), place.left + place.wide * 0.3), place.left + place.wide * 0.7);

      Object.assign(giver.style, { left: `${place.left}px`, top: `${place.top - melts}px`, width: `${place.wide}px`, height: `${place.high + melts}px` });

      start = from.top + window.scrollY;
      const time = { timeline: new ScrollTimeline(), rangeStart: `${start}px`, rangeEnd: `${start + place.way}px`, fill: 'both' };
      const run = (one, frames, more) => running.push(one.animate(frames, { ...time, ...more }));
      run(el, Array.from({ length: STEPS + 1 }, (_, i) => ({ clipPath: `path('${outlineAt(i / STEPS, place)}')` })));
      run(el.querySelector('[data-moves="picture"]'), { transform: ['translateY(0)', `translateY(${STAYS * place.way}px)`] });
      el.querySelectorAll('[data-moves="goes"]').forEach((one) => run(one, [{ opacity: 1 }, { opacity: 0, pointerEvents: 'none', offset: GONE }, { opacity: 0, pointerEvents: 'none' }]));
      el.dataset.flows = '';
    };

    // Whoever comes back to the words by keyboard finds them there
    const comesBack = ({ target }) => {
      if (target.matches(':focus-visible') && target.closest('[data-moves="goes"]')) window.scrollTo({ top: start, behavior: 'smooth' });
    };
    el.addEventListener('focusin', comesBack);

    const watch = new ResizeObserver(lays);
    watch.observe(el);
    watch.observe(slot.current);
    return () => {
      watch.disconnect();
      el.removeEventListener('focusin', comesBack);
      ends();
      delete el.dataset.flows;
      giver.removeAttribute('style');
    };
  }, [sheet, slot, on]);
}
