import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { excerpt } from '#lib/talks/excerpt.js';

/** How much shorter it is tried each time it doesn't fit, in letters, and what is never made shorter. */
const STEP = 5;
const LEAST = 20;

/**
 * How many letters of a text fit in its place, so that it is cut between two words and never inside one, as a line
 * clamp would.
 * text, marks: what stands there, and where the words found are in it;  most: as many letters as there may be
 * share: how many of them, of all, may stand before the first word found (0–1)
 * Returns { ref: of the text, a block whose parent is as high as there may be lines, most, before }: what Marked is given.
 * Where more than the words stands in the block, what holds them says so: data-cut
 */
export function useCutToFit(text, marks, most, share) {
  const ref = useRef(null);
  const [fit, setFit] = useState({ text, most });
  const now = fit.text === text ? Math.min(fit.most, most) : most;
  useLayoutEffect(() => {
    if (now > LEAST) cutSoon({ block: ref.current, text, marks, share, now, put: (most) => setFit({ text, most }) });
  });
  // At another width it begins again. It is higher at the same one when the site's letters come: it is cut further
  useEffect(() => {
    let width = ref.current.offsetWidth;
    const watch = new ResizeObserver(() => {
      // It may be asked once more after its card is gone
      if (!ref.current) return;
      if (ref.current.offsetWidth === width && !isTooLong(ref.current)) return;
      width = ref.current.offsetWidth;
      setFit({ text, most });
    });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [text, most]);
  return { ref, most: now, before: beforeOf(now, share) };
}

const isTooLong = (block) => block.offsetHeight > block.parentElement.clientHeight + 1;
const beforeOf = (most, share) => Math.round(most * share);

/* All the texts that were drawn just now are cut together, before they are seen: each is laid out in every shorter length at once,
   the page is measured one time, and the longest that fits is drawn. */
let waiting = [];
function cutSoon(one) {
  if (!waiting.length) queueMicrotask(cutAll);
  waiting.push(one);
}

function cutAll() {
  const long = waiting.filter(({ block }) => block.isConnected && isTooLong(block));
  waiting = [];
  if (!long.length) return;
  const tried = long.map((one) => ({ ...one, room: one.block.parentElement.clientHeight + 1, width: getComputedStyle(one.block).width })).map(layOut);
  const fits = tried.map(({ tries, room }) => (tries.find(({ block }) => block.offsetHeight <= room) ?? tries.at(-1)).most);
  tried.forEach(({ all }) => all.remove());
  flushSync(() => tried.forEach(({ put }, i) => put(fits[i])));
}

/** The text beside itself, unseen, in each length it may be cut to, the longest first. */
function layOut({ block, text, marks, share, now, room, width, put }) {
  const all = document.createElement('span');
  all.style.cssText = `position: absolute; visibility: hidden; width: ${width}`;
  const tries = [];
  let last = null;
  for (let most = now - STEP; most > LEAST - STEP; most -= STEP) {
    const pieces = excerpt(text, marks, most, beforeOf(most, share));
    const written = pieces.map((piece) => piece.text).join('');
    // Between two words nothing changes
    if (written === last) continue;
    last = written;
    const one = block.cloneNode(true);
    (one.querySelector('[data-cut]') ?? one).replaceChildren(...pieces.map(drawn));
    all.append(one);
    tries.push({ most, block: one });
  }
  block.parentElement.append(all);
  return { all, tries, room, put };
}

/** As Marked draws a piece. */
function drawn({ text, marked }) {
  if (!marked) return text;
  const mark = document.createElement('mark');
  mark.className = 'marked';
  mark.textContent = text;
  return mark;
}
