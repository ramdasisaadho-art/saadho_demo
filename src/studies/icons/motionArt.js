import { drawing, shares, families } from './marks.js';
import { films } from './filmMarks.js';
import { socialMarks, grounds } from './socialMarks.js';
import { bullets, invitations } from './questionMarks.js';

// The same paths as the stills in the playground. Separate the strokes that move
// together once, when the study loads. Only the social signs need local paint IDs.
export const art = {};
const gold = 'var(--study-gold)',
  clay = 'var(--study-clay)',
  paper = 'var(--paper-painted)';
const group = (name, body) => `<g data-stroke="${name}">${body}</g>`;
const p = (d, fill = 'currentColor', name = '') => `<path fill-rule="evenodd" data-stroke="${name}" d="${d}" fill="${fill}"/>`;
const stroke = (d, width = 1.7, name = 'trace', fill = gold) =>
  `<path data-stroke="${name}" d="${d}" fill="none" stroke="${fill}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}" pathLength="1"/>`;
const parts = (d) => d.split(/(?=M)/);
const paths = (raw) => [...raw.matchAll(/d="(M[^"]*)"/g)].map((m) => m[1]);
function splitParts(mark, names) {
  let i = 0;
  return mark.replace(/<path .*?\/>/g, (art) => group(names[i++] || 'fleck', art));
}

function social(name, type) {
  const seal = type === 'seal',
    m = socialMarks[name],
    g = grounds[type];
  const [a, b, c, d] = parts(m.ink),
    [e, ...f] = parts(m.edge);
  const edge = p(m.edge, gold, 'texture');
  let face = '';
  if (name === 'youtube') {
    face =
      '<defs><mask maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32" id="cut-ICON_ID"><rect width="32" height="32" fill="white"/>' +
      p(b, 'black', 'triangle') +
      '</mask></defs>' +
      '<g mask="url(#cut-ICON_ID)">' +
      p(a) +
      edge +
      '</g>';
  }
  if (name === 'instagram') {
    face =
      p(a + b) + p(c + d, 'currentColor', 'lens') + p(e, gold, 'flash') + p(f.join(''), gold, 'texture') + stroke('M11.5 15.7Q11.6 11.5 16 11.4', 1.8, 'shine');
  }
  if (name === 'facebook') {
    face = p(m.ink) + edge + stroke('M14.7 28L14.7 13Q13.6 3.6 22 5', 2.35) + stroke('M9 15L22 14.7', 1.8, 'cross');
  }
  if (name === 'linkedin') {
    face = p(a) + p(b, 'currentColor', 'arch') + group('dot', p(c) + p(e, gold)) + p(f.join(''), gold);
  }
  if (name === 'email') {
    face =
      group('flap', p(a) + p(e, gold)) +
      group('letter', p('M5 9L27 8V20H5Z', paper) + p('M9 12L23 11.8 21 13 9 13.5ZM9 15H18V16.5H9Z', clay)) +
      group('body', p(b) + p(f.join(''), gold));
  }
  const ground = seal
    ? group('stamp', p(g.path, 'url(#pigment-ICON_ID)') + p(g.light, 'var(--paper-dawn)', 'glaze'))
    : group('under', p(g.path, 'url(#pigment-ICON_ID)') + p(g.light, gold, 'dry'));
  const sign = '<g transform="translate(8 8) scale(.75)">' + group('sign', face) + '</g>';
  const tones = seal ? ['--pigment-sindoor', '--clay-500', '--clay-700'] : ['--pigment-gold', '--pigment-umber', '--paper-dawn'];
  const stops = tones.map((tone, i) => `<stop offset="${i / 2}" stop-color="var(${tone})"/>`).join('');
  const gradient = `<defs><linearGradient id="pigment-ICON_ID" x2="1" y2="${seal ? 1 : 0}">${stops}</linearGradient></defs>`;
  return gradient + (seal ? group('imprint', ground + sign) : ground + sign);
}

export const networks = Object.keys(socialMarks);
for (const name of networks) {
  art['underline-' + name] = social(name, 'underline');
  art['seal-' + name] = social(name, 'seal');
}

const [triangle, grain] = paths(films.screen.play);
const [frame, windowGold] = paths(films.screen.theater),
  [inside, ...trim] = parts(windowGold);
const pause = group(
  'bars',
  p('M7.7 5Q11 4 13 5L12.8 26Q10 27.4 7.8 26L8.1 14 7.3 17Z', 'currentColor', 'first') +
    p('M19 5Q21 4 24.3 5L24.8 23 24 26.8Q20 27 19 26Z', 'currentColor', 'last'),
);
art.play = group('triangle', p(triangle) + p(grain, gold)) + pause;
art.theater = group('frame', p(frame) + p(trim.join(''), gold)) + p(inside, gold, 'triangle');

for (const [name, draw] of Object.entries({ ...bullets, dialogue: invitations.dialogue })) {
  if (name === 'spark') continue;
  const [a, b] = parts(draw.ink),
    [one, two, three] = parts(draw.gold);
  let mark;
  if (name === 'seed') mark = p(a, clay, 'husk') + p(one, gold, 'kernel');
  if (name === 'quotes') mark = group('left', p(a, clay) + p(one, gold)) + group('right', p(b, clay) + p(two, gold));
  if (name === 'leaf') mark = group('blade', p(draw.ink, clay) + p(draw.gold, gold, 'vein') + stroke('M5 26Q12 16 24 8', 1.35));
  if (name === 'voice') mark = p(draw.ink, clay, 'bubble') + p(one, gold, 'bead');
  if (name === 'dialogue') mark = p(draw.ink, clay, 'bubble') + p(three, gold) + p(one, gold, 'hook') + p(two, gold, 'dot');
  art[name] = mark;
}

const [branches, nodes, third, flecks] = paths(shares.dots.art);
const [node1, node2] = parts(nodes);
art.dots =
  p(branches) +
  p(node1, 'currentColor', 'node1') +
  p(node2, 'currentColor', 'node3') +
  p(third, clay, 'node2') +
  p(flecks, gold, 'texture') +
  stroke('M7 16L25 6.5M7 16L25 25.5', 2.5);
art.box = splitParts(shares.box.art, ['tray', 'lift', 'texture']);
art.plane = stroke('M2 29Q10 22 18 13', 1.45) + group('fly', shares.plane.art);
art.bowl = splitParts(shares.bowl.art, ['cup', 'lift', 'base', 'texture']);
const [wire, loop, shine, , , joint] = paths(shares.rings.art);
art.rings =
  p(wire) +
  stroke('M8 16L23 7M8 16L23 25', 1.9) +
  group('node2', p(loop) + p(shine, gold)) +
  group('node3', '<g transform="translate(48 32) rotate(180)">' + p(loop) + p(shine, gold) + '</g>') +
  p(joint, clay, 'node1');

export const controls = ['forward', 'step', 'down', 'search', 'narrow', 'close', 'save', 'link', 'tick', 'again', 'exit'];
const brush = families.indexOf('Brush');
for (const name of [...controls, 'send']) {
  const d = name === 'send' ? '' : drawing(name, brush),
    [a, b, c] = paths(d);
  let mark = '';
  if (name === 'forward') mark = splitParts(d, ['shaft', 'head', 'texture']);
  if (name === 'step') mark = splitParts(d, ['back', 'front', 'texture']);
  if (name === 'down') mark = group('fold', d);
  if (name === 'search') mark = group('glass', d + stroke('M8.2 13Q8 8.1 13.3 8.1', 1.85));
  if (name === 'narrow')
    mark =
      parts(a)
        .map((x, i) => p(x, 'currentColor', 'line' + i))
        .join('') + p(b, gold, 'texture');
  if (name === 'close') mark = splitParts(d, ['left', 'right', 'texture']);
  if (name === 'save') mark = p(parts(a)[0], gold, 'paint') + d;
  if (name === 'send')
    mark =
      group(
        'launch',
        p('M2 26Q3 12 17 10L17 4 24 9 22 6.5 30.3 14 24 19 27 15.8 17 23.2 17.5 17.1Q10.2 16.6 4 23L8 18Z') +
          p('M3 19Q6 10 16 9L11 11Q6 13 3 19ZM8 20Q13 16 17 18L11 19ZM21 10L29 14 25 13Z', gold),
      ) + stroke('M2 27Q6 14 19 14', 1.5);
  if (name === 'link')
    mark = group('upper', p(a)) + group('lower', '<g transform="rotate(180 16 16)">' + p(a) + '</g>') + p(c, clay, 'catch') + p(paths(d)[3], gold, 'texture');
  if (name === 'tick') mark = d + stroke('M4 16L12.2 23.5Q20 14 28.2 6.4', 3);
  if (name === 'again') mark = group('turn', d);
  if (name === 'exit') mark = splitParts(d, ['door', 'leave', 'texture']);
  art[name] = mark;
}
