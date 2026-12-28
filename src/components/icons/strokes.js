/*
  How an icon is written down. A drawing is

    { art, move, defs? }

  art   its strokes as SVG, on a square of 32 (an arrow lies in the middle 22 of its height). What is seen only
        while it moves is left out of the page: such a drawing is a function, art(isMoving), and adds it then
  move  what its strokes do as a hand comes near: move(hand), hand as moveIcon.js gives it. All go back to where they were
  defs  what its paints need beside it, a gradient say

  A stroke that moves has a name (data-stroke). A stroke without a colour takes that of the words round it; gold and clay
  may be given another by the ground they lie on (--icon-gold, --icon-clay).
*/
export const GOLD = 'var(--icon-gold, var(--pigment-gold))';
export const CLAY = 'var(--icon-clay, var(--clay-500))';
export const PAPER = 'var(--paper-painted)';

const said = (attributes) => Object.entries(attributes).map(([key, value]) => (value === undefined ? '' : ` ${key}="${value}"`)).join('');

/** One touch of the brush. name: only if it moves; light: how much of it is seen at rest */
export const stroke = (d, { fill, name, light } = {}) => `<path${said({ 'data-stroke': name, fill, opacity: light })} d="${d}"/>`;

/** Strokes that move together. */
export const group = (name, body, light) => `<g${said({ 'data-stroke': name, opacity: light })}>${body}</g>`;

/** A line that runs along a stroke and is gone again: only while it moves. */
export const trace = (d, { width = 1.7, name = 'trace', color = GOLD } = {}) =>
  `<path data-stroke="${name}" d="${d}" pathLength="1" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1" stroke-dashoffset="1" opacity="0"/>`;

/**
 * A sign that is written again (hand.write, moveIcon.js): it is seen through a mask, over a trace of itself the strokes of a hand while they go. Only while it moves.
 * name: unlike any other's;  brush: how broad the hand's brush is;  strokes: how it would write the sign, one after another. They only have to go over it.
 */
export const written = (sign, name, { brush, strokes }) => {
  const id = `written-${name}`;
  const hand = strokes.map((d) => `<path data-stroke="written" d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="${brush}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 2" stroke-dashoffset="1.001"/>`);
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="36" height="36"><path data-stroke="whole" fill="#fff" d="M-2-2H34V34H-2Z"/>${hand.join('')}</mask><g mask="url(#${id})">${sign}</g>`;
};

/** How far a mark is put down between two moments of its way, 0 to 1 (--icon-drawn, icon.css). */
const between = (from, to) => `clamp(0,(var(--icon-drawn) - ${from})/${(to - from).toFixed(2)},1)`;

/** A hair of the brush, which runs along as a mark is put down, from one moment of its way to another. Several beside each other, each ending where it likes, are a stroke. */
export const hair = (d, { width, color, from = 0, to = 1 }) =>
  `<path d="${d}" pathLength="1" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 2" style="stroke-dashoffset:calc(1.001 - ${between(from, to)});opacity:${between(from, from + 0.04)}"/>`;

/** What is there once a mark is put down. It comes down a little larger than it lies (size), as a stamp does. */
export const laid = (body, size = 1) =>
  `<g style="opacity:var(--icon-filled);transform-box:view-box;transform-origin:16px 16px;transform:scale(calc(${size} + ${(1 - size).toFixed(2)}*var(--icon-drawn)))">${body}</g>`;

/** What a drawing is made of: at rest, or with all that comes while it moves. */
export const artOf = ({ art }, isMoving = false) => (typeof art === 'function' ? art(isMoving) : art);

/** Where a stroke is, for a movement: so far across and down, so large, turned by so many degrees. */
export const pose = (x = 0, y = 0, size = 1, turn = 0) => `translate(${x}px,${y}px) rotate(${turn}deg) scale(${size})`;
export const HOME = pose();
