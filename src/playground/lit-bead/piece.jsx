import { useEffect, useState } from 'react';
import { BeadRow } from '#sections/parts/list/find/BeadRow.jsx';
import { Afloat } from './Afloat.jsx';
import { Daybreak } from './Daybreak.jsx';
import { Diya } from './Diya.jsx';
import { Sky } from './Sky.jsx';
import { Stroke } from './Stroke.jsx';

const NAMES = ['Fear', 'Anger', 'Loneliness', 'Love', 'Attachment', 'Grief'];
const LONG = 'Karma, Dharma & Death';
const REST = 'at rest';
const QUICK = ['Fear', 'Love', 'Grief', 'Attachment'];

/** Pressed quickly, one after another: which is lit just now. */
function useQuick(isQuick) {
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    setTurn(0);
    if (!isQuick) return undefined;
    const next = setInterval(() => setTurn((n) => Math.min(n + 1, QUICK.length - 1)), 140);
    return () => clearInterval(next);
  }, [isQuick]);
  return isQuick ? QUICK[turn] : null;
}

/** The row as the talks' head has it, over the same piece of the painting; and the same on paper. */
function Shown({ Row, go, lit: asked = null, hasLast = false, quick = false, pale = null }) {
  const pressed = useQuick(quick);
  const lit = pressed ?? asked;
  const row = {
    beads: NAMES.map((name) => ({ key: name, name, isLit: name === lit, isPale: name === pale, link: { href: '#', 'aria-current': name === lit ? 'true' : undefined, onClick: (e) => (e.preventDefault(), go(`${name} lit`)) } })),
    last: lit && !NAMES.includes(lit) ? lit : null,
    hasLast,
    every: 'Every subject',
    takeOff: 'take off',
    onOpen: () => go('chosen from every subject'),
    onLetGo: (e) => (e.preventDefault(), go(REST)),
  };
  return (
    <Sky night={<Row {...row} />} paper={<Row {...row} />} />
  );
}

const shown = (Row) => (props) => <Shown {...props} Row={Row} />;

export default {
  part: ['talks/subjects'],
  tab: 'The chosen one lights',
  names: {
    thread: 'Gold ring, on a thread',
    daybreak: 'Fills like daybreak',
    stroke: 'One stroke of gold',
    afloat: 'One light in a long pill',
    diya: 'Small flame inside',
  },
  notes: {
    thread: 'The chosen one gets a thin gold ring, and the others step back. All hang on one thread, so they are clearly one row. Above it is seen on the evening sky, below on paper.',
    daybreak: 'The light rises in it from below, like a morning. Watch the word turn from light to dark as the light passes it. Above on the sky, below on paper.',
    stroke: 'One stroke of gold is painted over the word, from left to right. The boldest edge of the five. Above on the sky, below on paper.',
    afloat: 'All words lie in one long pill, and there is one light. Choose another: the light drifts to it and passes under those between. Above on the sky, below on paper.',
    diya: 'The chosen one opens to both sides and a small flame stands in it. The only one that moves its neighbours. Above on the sky, below on paper.',
  },
  tile: { width: 740, state: 'Attachment lit' },
  uses: { thread: ['/talks', '/study/talks?tags=beads'] },
  on: ['paper'],
  wide: 'page',
  states: {
    [REST]: {},
    near: { as: 'hover' },
    pressed: { as: 'hover active' },
    'by keyboard': { as: 'focus-visible' },
    ...Object.fromEntries(NAMES.map((name) => [`${name} lit`, { lit: name }])),
    'lit, near': { lit: 'Attachment', as: 'hover' },
    'lit, pressed': { lit: 'Attachment', as: 'hover active' },
    'lit, by keyboard': { lit: 'Attachment', as: 'focus-visible' },
    'one with no talk': { pale: 'Love' },
    'with every subject': { hasLast: true },
    'chosen from every subject': { lit: 'Suffering & Loss', hasLast: true },
    'a long name': { lit: LONG, hasLast: true },
    'four quick presses': { quick: true },
  },
  ways: [
    [REST, 'Attachment lit'],
    ['Attachment lit', REST],
    ['Loneliness lit', 'Love lit'],
    ['Fear lit', 'Attachment lit'],
    ['Attachment lit', 'Fear lit'],
    [REST, 'four quick presses'],
    ['with every subject', 'a long name'],
    ['Fear lit', 'a long name'],
    ['a long name', 'with every subject'],
  ],
  versions: { thread: shown(BeadRow), daybreak: shown(Daybreak), stroke: shown(Stroke), afloat: shown(Afloat), diya: shown(Diya) },
};
