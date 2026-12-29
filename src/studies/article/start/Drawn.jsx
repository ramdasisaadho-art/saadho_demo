import { useCallback, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '#lib/cx.js';
import { inkOf } from './letterShape.js';
import { takeLetter, useFirst, useShapeOf, useTaken } from './opening.js';
import './drawn.css';

/** What is drawn at a paragraph's beginning: for the eye only. It stands before the first word, on the first line. */
export function Drawn({ paragraph, className, style, children }) {
  const [holder] = useState(() => {
    const el = document.createElement('span');
    el.setAttribute('aria-hidden', 'true');
    return el;
  });
  useLayoutEffect(() => {
    paragraph.prepend(holder);
    return () => holder.remove();
  }, [paragraph, holder]);
  useLayoutEffect(() => {
    holder.className = cx('article-start', className);
    holder.style.cssText = '';
    for (const [name, value] of Object.entries(style ?? {})) holder.style.setProperty(name, value);
  });
  return createPortal(children, holder);
}

/** How high a line's letters reach, in parts of their size: capitals; in Hindi to the line they hang from. */
export function riseOf(font, lang) {
  const g = document.createElement('canvas').getContext('2d');
  g.font = font(200);
  return g.measureText(lang === 'hi' ? 'न' : 'H').actualBoundingBoxAscent / 200;
}

/** On how many lines the words of a paragraph stand. */
function linesIn(paragraph, lineHeight) {
  const words = document.createRange();
  words.setStartAfter(paragraph.querySelector('.article-start__plain'));
  words.setEndAfter(paragraph.lastChild);
  const all = [...words.getClientRects()].filter(({ width }) => width > 0);
  return Math.round((Math.max(...all.map((r) => r.bottom)) - Math.min(...all.map((r) => r.top))) / lineHeight + 0.2);
}

/**
 * A large first letter, exact: it stands on one of the paragraph's lines and reaches as high as the first line's capitals; in Hindi it hangs
 * from the line the first line hangs from. In a paragraph shorter than itself it is as many lines high as there are; over a single line it rises.
 *
 * className  the design's
 * formOf     (letter, lang) => a promise of how it is drawn, in hundredths of its size, y 0 where it stands:
 *            { rise: how high a capital is, left, right, down: how far its ink goes, ends?: where the word goes on, draw: () => SVG }
 * lines      how many it is high;  gap: to the text, in parts of the text's size
 * inMargin   it stands beside the text; where there is no margin, the paragraph makes room for it
 */
export function FirstLetter({ paragraph, lang, className, formOf, lines, gap, inMargin }) {
  const first = useFirst(paragraph);
  useTaken(paragraph, className, takeLetter);
  const [drawn, setDrawn] = useState(null);

  const fit = useCallback(async () => {
    if (!first) return;
    const form = await formOf(first.letter, lang);
    if (!paragraph.classList.contains(className)) return;
    const { fontFamily, fontWeight, fontSize, lineHeight } = getComputedStyle(paragraph);
    const [letters, line] = [parseFloat(fontSize), parseFloat(lineHeight)];
    const rise = riseOf((px) => `${fontWeight} ${px}px ${fontFamily}`, lang) * letters;
    const holder = paragraph.querySelector('.article-start');
    const besides = gap * letters;

    const sized = (high) => {
      const scale = ((high - 1) * line + rise) / form.rise;
      const width = (form.right - form.left) * scale;
      // A sign under the letter, or the tail of a Q, may need the next line's room too
      const under = form.down * scale > line - rise - letters * 0.12 ? 1 : 0;
      return { high, line, scale, width, under, form, letters, rise, besides };
    };
    const room = (size) => {
      holder.style.setProperty('--w', `${(size.width + besides).toFixed(2)}px`);
      holder.style.setProperty('--h', size.high + size.under);
    };
    paragraph.classList.add('has-letter');
    paragraph.classList.remove('has-letter--rises');
    let size = sized(lines);
    // The largest its margin has room for; none of three lines or more: the paragraph makes room
    const margin = paragraph.getBoundingClientRect().left - 16 - besides;
    while (inMargin && size.width > margin && size.high > 3) size = sized(size.high - 1);
    const isBeside = inMargin && size.width > margin;
    room(size);
    paragraph.classList.toggle('has-letter--beside', Boolean(isBeside));
    paragraph.style.setProperty('--letter-room', `${(size.width + besides).toFixed(2)}px`);
    while (size.high > 2 && linesIn(paragraph, line) < size.high) {
      size = sized(size.high - 1);
      room(size);
    }
    const rises = lang !== 'hi' && linesIn(paragraph, line) < 2;
    paragraph.classList.toggle('has-letter--rises', rises);
    paragraph.style.setProperty('--letter-room', `${(size.width + besides).toFixed(2)}px`);
    setDrawn({ ...size, rises });
  }, [paragraph, lang, first, className, formOf, lines, gap, inMargin]);

  useShapeOf(paragraph, fit);
  useLayoutEffect(() => () => {
    paragraph.classList.remove('has-letter', 'has-letter--rises', 'has-letter--beside');
    paragraph.style.removeProperty('--letter-room');
  }, [paragraph]);

  if (!first) return null;
  const at = drawn && { x: -drawn.form.left * drawn.scale, y: 1 + (drawn.rises ? 0 : (drawn.high - 1) * drawn.line) };
  return (
    <Drawn
      paragraph={paragraph}
      className={cx('first-letter', inMargin && 'first-letter--margin')}
      style={drawn && { '--w': `${(drawn.width + drawn.besides).toFixed(2)}px`, '--h': drawn.rises ? 1 : drawn.high + drawn.under }}
    >
      {drawn && (
        <svg className="first-letter__drawn" width="1" height="1" focusable="false">
          <g transform={`translate(${at.x.toFixed(2)} ${at.y.toFixed(2)}) scale(${drawn.scale.toFixed(5)})`}>{drawn.form.draw()}</g>
          {first.before && <OpeningMark mark={first.before} at={at} drawn={drawn} />}
          {lang === 'hi' && !first.alone && !inMargin && drawn.form.ends && (
            <rect className="first-letter__line" x={at.x + drawn.form.ends * drawn.scale - 2} y={1 - drawn.rise} width={drawn.width + drawn.besides - at.x - drawn.form.ends * drawn.scale + 2.5} height={drawn.letters * 0.058} />
          )}
        </svg>
      )}
    </Drawn>
  );
}

/** A quotation mark the paragraph opens with: small, outside the letter's upper corner, so that the letter keeps the text's edge. */
function OpeningMark({ mark, at, drawn }) {
  const size = drawn.letters * 1.5;
  return (
    <text className="first-letter__mark" x={-drawn.letters * 0.14} y={at.y - drawn.form.rise * drawn.scale + size * 0.7} fontSize={size} textAnchor="end">
      {mark}
    </text>
  );
}

/** A letter of a face of the page's, as large as it is wanted. token: the face (tokens.css);  weight */
export const letterOf = (token, weight) => {
  const font = (px) => `${weight} ${px}px ${getComputedStyle(document.documentElement).getPropertyValue(token)}`;
  return async (letter, lang) => {
    await document.fonts.load(font(100), letter);
    const g = document.createElement('canvas').getContext('2d');
    g.font = font(200);
    return {
      rise: riseOf(font, lang) * 100,
      ...inkOf(letter, font),
      // Where the word goes on: as far as the line reaches from which a Hindi letter hangs, whatever sign goes past it
      ends: g.measureText(letter).width / 2,
      draw: () => <text className="first-letter__letter" style={{ font: font(100) }}>{letter}</text>,
    };
  };
};

const serif = letterOf('--font-serif', 400);
const hindi = letterOf('--font-devanagari', 300);
export const serifLetter = (letter, lang) => (lang === 'hi' ? hindi : serif)(letter, lang);
