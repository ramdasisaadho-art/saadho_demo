import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { letterBoxes } from '#lib/letterBoxes.js';
import { strokeOf } from './brush.js';
import './brush-marks.css';

/*
  How a stroke lies on its line, in shares of the letters' size.
    from, to       its top and its foot, from the line the letters stand on (above it is less than nothing)
    before, after  how far it goes beyond the words at both ends
    dry            how much the paint has run out at its start and its end;  dries: over all the lines of a sentence, from one dip
    low            how much lower it lies under Devanagari, whose signs reach further down
    isDrawn        it is the site's own line under a word (icons/BrushLine.jsx), which the sheet has, and not one of the dry brush
*/
const KINDS = {
  full: { from: -0.86, to: 0.3, before: 0.22, after: 0.7 },
  half: { from: -0.36, to: 0.22, before: 0.18, after: 0.6, low: 0.04 },
  clay: { from: -0.86, to: 0.3, before: 0.22, after: 0.7 },
  dip: { from: -0.86, to: 0.3, before: 0.22, after: 0.7, dry: [0, 0.95], dries: true },
  line: { from: 0.14, to: 0.31, before: 0.08, after: 0.4, dry: [0.05, 0.5], low: 0.1 },
  under: { from: 0.2, to: 0.46, before: 0.02, after: 0.08, low: 0.1, isDrawn: true },
  large: { from: -0.88, to: 0.32, before: 0.24, after: 0.8 },
  title: { from: -0.24, to: 0.16, before: 0.1, after: 0.5, low: 0.04 },
  last: { from: -0.88, to: 0.32, before: 0.24, after: 0.8, runsOut: true },
};

/** How high the line the letters stand on is in an element's own boxes, as a share of them. */
function baselineOf({ fontWeight, fontSize, fontFamily }) {
  const canvas = document.createElement('canvas').getContext('2d');
  // (`font` is empty where the face's axes are set, as they are in Hindi)
  canvas.font = `${fontWeight} ${fontSize} ${fontFamily}`;
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = canvas.measureText('x');
  return up / (up + down);
}

/** The lines an element's words take: [{ left, right, foot }], foot being where the letters stand. */
function linesOf(el, style) {
  const baseline = baselineOf(style);
  const lines = [];
  for (const { left, right, top, height } of letterBoxes(el)) {
    const foot = top + height * baseline;
    const line = lines.find((one) => Math.abs(one.foot - foot) < height / 2);
    if (line) Object.assign(line, { left: Math.min(line.left, left), right: Math.max(line.right, right) });
    else lines.push({ left, right, foot });
  }
  return lines;
}

/** A number of its own for every sentence, so that each has strokes of its own, and the same ones each time. */
const seedOf = (words) => [...words].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)) % 65521, 7);

/** The strokes of one mark, a line each, as they lie in the layer (`at`, its box). */
function strokesOf(el, kind, at) {
  const style = getComputedStyle(el);
  const size = parseFloat(style.fontSize);
  const { from, to, before, after, dry, dries, low = 0, runsOut, isDrawn } = KINDS[kind];
  const down = el.closest(':lang(hi)') ? low : 0;
  const lines = linesOf(el, style);
  const seed = seedOf(el.textContent);
  return lines.map(({ left, right, foot }, i) => {
    const isLast = i === lines.length - 1;
    // (its drawing has a little air at both its ends, which is drawn out with it)
    const air = isDrawn ? (right - left) / 118 : 0;
    const x = left - at.left - size * before - air;
    const height = size * (to - from);
    const words = right - left + size * (before + after) + 2 * air;
    // The last words of all: the stroke goes on to the text's edge, and dries out on its way
    const width = runsOut && isLast ? Math.max(words, at.width - x) : words;
    const share = (n) => dry[0] + ((dry[1] - dry[0]) * n) / lines.length;
    return {
      x,
      y: foot - at.top + size * (from + down),
      width,
      height,
      ...(!isDrawn && strokeOf({
        width,
        height,
        seed: seed * 31 + i,
        dry: dries ? [share(i), share(i + 1)] : runsOut && isLast ? [0, 0.85] : dry,
        tail: runsOut && isLast ? Math.max(height, (width - words) * 0.9) : undefined,
      })),
    };
  });
}

/** The nearest element that is a box of its own: words in a line have none that could be watched. */
function boxAround(el) {
  let box = el;
  while (box.parentElement && ['inline', 'contents'].includes(getComputedStyle(box).display)) box = box.parentElement;
  return box;
}

/**
 * The brush's marks behind the words of the element it stands in, the last of all in it: behind all of them, or behind what `marks`, a
 * selector, finds there. A stroke for each line as it is broken now, laid from the left, softly, once one has come to it.
 * Around words in a line: BrushedWords.jsx.
 * kind:  full, half, clay, dip, line, under (above); one mark may say another by itself: data-brush="large"
 * laid:  left out, it is laid as one comes to it; true / false says when
 */
export function BrushMarks({ kind = 'full', marks, laid }) {
  const layer = useRef(null);
  const [drawn, setDrawn] = useState([]);
  const [reached, setReached] = useState(() => new Set());

  useLayoutEffect(() => {
    const ground = layer.current.parentElement;
    const found = marks ? [...ground.querySelectorAll(marks)] : [ground];
    const draw = () => {
      const at = layer.current?.getBoundingClientRect();
      if (at) setDrawn(found.map((el) => {
        const how = el.dataset.brush ?? kind;
        return { how, strokes: strokesOf(el, how, at) };
      }));
    };
    // (again when its height changes too: a photo has come, the letters are there)
    const watch = new ResizeObserver(draw);
    const box = boxAround(ground);
    watch.observe(box);
    // …and when the words beside it have changed, which can break its lines elsewhere though the box stays as large
    const beside = new MutationObserver((changes) => {
      if (changes.some(({ target }) => !target.closest?.('.brush-marks'))) draw();
    });
    beside.observe(box, { childList: true, subtree: true });
    document.fonts.ready.then(draw);
    document.fonts.addEventListener('loadingdone', draw);
    const reach = new IntersectionObserver(
      (seen) => {
        const now = seen.filter((one) => one.isIntersecting).map((one) => found.indexOf(one.target));
        for (const i of now) reach.unobserve(found[i]);
        if (now.length) setReached((before) => new Set([...before, ...now]));
      },
      // All that is over the lowest part of the screen, however far one has come at once
      { rootMargin: '1000000px 0px -20% 0px' },
    );
    for (const el of found) reach.observe(el);
    return () => {
      watch.disconnect();
      beside.disconnect();
      document.fonts.removeEventListener('loadingdone', draw);
      reach.disconnect();
    };
  }, [kind, marks]);

  return (
    // (a span: it may stand in a paragraph)
    <span ref={layer} className="brush-marks" aria-hidden="true">
      {drawn.map(({ how, strokes }, i) =>
        strokes.map(({ x, y, width, height, paint, gold }, line) => (
          <svg
            key={`${i}.${line}`}
            className={cx('brush-marks__stroke', `brush-marks__stroke--${how}`, (laid ?? reached.has(i)) && 'is-laid')}
            style={{ left: x, top: y, '--brush-line': line }}
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
          >
            {paint && <path className="brush-marks__paint" d={paint} />}
            {gold && <path className="brush-marks__gold" d={gold} />}
          </svg>
        )),
      )}
    </span>
  );
}
