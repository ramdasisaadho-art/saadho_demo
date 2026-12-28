import { CLAY, GOLD, HOME, group, pose, stroke, trace } from '#components/icons/strokes.js';
import { networks } from '#components/icons/brushDrawings.js';
import { shares } from './marks.js';
import { bullets } from './questionMarks.js';
import { grounds } from './socialMarks.js';

/*
  Drawings in the brush that weren't picked, written as the site's are (components/icons/strokes.js): to be put behind a name of the site's list
  (iconChoices.jsx). The shapes are those of the stills in the playground; here the strokes that move get their names.
*/

const parts = (d) => d.split(/(?=M)/);
const paths = (art) => [...art.matchAll(/d="(M[^"]*)"/g)].map((found) => found[1]);
const gold = (d, name, light) => stroke(d, { fill: GOLD, name, light });
const clay = (d, name) => stroke(d, { fill: CLAY, name });

/* ---------- Beside a question ---------- */

const markOf = ({ ink, gold: light }) => ({ ink: parts(ink), light: parts(light) });
const seed = markOf(bullets.seed);
const quotes = markOf(bullets.quotes);
const voice = markOf(bullets.voice);

export const questions = {
  seed: {
    title: bullets.seed.title,
    art: clay(seed.ink[0], 'husk') + gold(seed.light[0], 'kernel'),
    move(hand) {
      hand.move('husk', ['rotate(0deg)', 'rotate(78deg)', 'rotate(0deg)'], 1.48, { curve: hand.tone, about: 'middle' });
      hand.move('kernel', [HOME, pose(0, 0, 0.62), pose(0, -1.7, 1.16), HOME], 1.32, { at: 0.05 });
    },
  },
  quotes: {
    title: bullets.quotes.title,
    art: group('left', clay(quotes.ink[0]) + gold(quotes.light[0])) + group('right', clay(quotes.ink[1]) + gold(quotes.light[1])),
    move(hand) {
      hand.pulse('left', pose(-0.7, -3, 1.09, -9), 1.02);
      hand.pulse('right', pose(-0.7, -3, 1.09, -9), 1.02, 0.16);
    },
  },
  leaf: {
    title: bullets.leaf.title,
    art: (isMoving) => group('blade', clay(bullets.leaf.ink) + gold(bullets.leaf.gold) + (isMoving ? trace('M5 26Q12 16 24 8', { width: 1.35 }) : '')),
    move(hand) {
      hand.move('blade', [HOME, pose(0, 0, 1.04, -12), pose(0, 0, 1.02, 4), HOME], 1.55, { curve: hand.tone, about: 'bottom' });
      hand.trace('trace', 1, 0.08);
    },
  },
  voice: {
    title: bullets.voice.title,
    art: clay(bullets.voice.ink, 'bubble') + gold(voice.light[0], 'bead'),
    move(hand) {
      hand.pulse('bubble', pose(0, -0.7, 1.07, -3), 1.17);
      hand.move('bead', [HOME, pose(-3, 0, 0.86), pose(3, 0, 1.14), HOME], 1.33, { curve: hand.tone });
    },
  },
};

/* ---------- To share ---------- */

/** Two leaves of a branch, and what joins them. */
function moveBranch(hand) {
  hand.pulse('node1', pose(0, 0, 1.18), 0.71);
  hand.trace();
  hand.pulse('node2', pose(0.8, -0.8, 1.13), 0.85, 0.23);
  hand.pulse('node3', pose(0.8, 0.8, 1.13), 0.85, 0.38);
}

const [branches, nodes, third, flecks] = paths(shares.dots.art);
const [near, far] = parts(nodes);
const [tray, lid, trayLight] = paths(shares.box.art);
const [wire, loop, shine, , , joint] = paths(shares.rings.art);
const ring = stroke(loop) + gold(shine, undefined, 0.78);

export const sharing = {
  dots: {
    title: shares.dots.title,
    art: (isMoving) =>
      stroke(branches) + stroke(near, { name: 'node1' }) + stroke(far, { name: 'node3' }) + clay(third, 'node2') + gold(flecks, 'texture', 0.8) + (isMoving ? trace('M7 16L25 6.5M7 16L25 25.5', { width: 2.5 }) : ''),
    move(hand) {
      moveBranch(hand);
      hand.fade('texture', [0.8, 0.18, 0.8], 1.18);
    },
  },
  box: {
    title: shares.box.title,
    art: stroke(tray, { name: 'tray' }) + clay(lid, 'lift') + gold(trayLight, 'texture', 0.62),
    move(hand) {
      hand.move('lift', [HOME, pose(0, 1.2), pose(0, -4), HOME], 1.21);
      hand.pulse('tray', pose(0, 1, 1.03), 0.89, 0.15);
      hand.fade('texture', [0.62, 0, 0.62], 1.21);
    },
  },
  plane: {
    title: shares.plane.title,
    art: (isMoving) => (isMoving ? trace('M2 29Q10 22 18 13', { width: 1.45 }) : '') + group('fly', shares.plane.art),
    move(hand) {
      hand.play(
        'fly',
        [
          { transform: HOME, opacity: 1 },
          { transform: pose(-1.8, 1.5, 1, -4), opacity: 1, offset: 0.17 },
          { transform: pose(10, -9, 0.78, 5), opacity: 0, offset: 0.49 },
          { transform: pose(-5, 4, 0.88, -6), opacity: 0, offset: 0.5 },
          { transform: HOME, opacity: 1 },
        ],
        1.42,
        { curve: hand.tone },
      );
      hand.trace('trace', 0.79, 0.07);
    },
  },
  rings: {
    title: shares.rings.title,
    art: (isMoving) =>
      stroke(wire) +
      (isMoving ? trace('M8 16L23 7M8 16L23 25', { width: 1.9 }) : '') +
      group('node2', ring) +
      group('node3', `<g transform="translate(48 32) rotate(180)">${ring}</g>`) +
      clay(joint, 'node1'),
    move: moveBranch,
  },
  send: {
    title: 'Forward arrow',
    art: (isMoving) =>
      group(
        'launch',
        stroke('M2 26Q3 12 17 10L17 4 24 9 22 6.5 30.3 14 24 19 27 15.8 17 23.2 17.5 17.1Q10.2 16.6 4 23L8 18Z') + gold('M3 19Q6 10 16 9L11 11Q6 13 3 19ZM8 20Q13 16 17 18L11 19ZM21 10L29 14 25 13Z'),
      ) + (isMoving ? trace('M2 27Q6 14 19 14', { width: 1.5 }) : ''),
    move(hand) {
      hand.pulse('launch', pose(2.4, -2.8, 1.04, -6), 1.23);
      hand.trace();
    },
  },
};

/* ---------- The footer's, on one stroke of gold ---------- */

const GOLD_STROKE =
  '<linearGradient id="icon-gold-stroke" x2="1"><stop stop-color="var(--pigment-gold)"/><stop offset=".5" stop-color="var(--pigment-umber)"/><stop offset="1" stop-color="var(--paper-dawn)"/></linearGradient>';

export const onGold = Object.fromEntries(
  Object.entries(networks).map(([name, { sign, move }]) => [
    name,
    {
      defs: GOLD_STROKE,
      art: (isMoving) =>
        `<g transform="scale(.8)">` +
        group('under', stroke(grounds.underline.path, { fill: 'url(#icon-gold-stroke)' }) + gold(grounds.underline.light, undefined, 0.8)) +
        `<g transform="translate(8 8) scale(.75)" style="--icon-cut:var(--paper-painted)" fill="color-mix(in srgb, var(--ink) 65%, var(--clay-600))">${group('sign', sign(isMoving))}</g></g>`,
      move(hand) {
        hand.move('under', ['scaleX(1)', 'scaleX(.31)', 'scaleX(1.07)', 'scaleX(1)'], 1.16, { about: 'left' });
        hand.fade('under', [1, 0.5, 1, 1], 1.16);
        // Facebook's leans by itself
        if (name !== 'facebook') hand.pulse('sign', pose(0, -1.6, 1.02), 1.18);
        move(hand);
      },
    },
  ]),
);
