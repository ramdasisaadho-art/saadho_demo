import { useState } from 'react';
import { FootRests } from '#studies/talks/rests/FootRests.jsx';
import { FootMist } from './FootMist.jsx';
import { FootMonths } from './FootMonths.jsx';
import { FootOfList } from './FootOfList.jsx';
import { FootStream } from './FootStream.jsx';
import { FootVessels } from './FootVessels.jsx';

/** Here nothing is remembered of the switch. */
function Rests({ comes, ...way }) {
  const [isOn, set] = useState(true);
  return <FootRests {...way} bySelf={comes ? { isOn, set } : undefined} />;
}

const under = (Foot) => ({ go, state, on, ...props }) => <FootOfList Foot={Foot} {...props} />;

export default {
  title: 'The foot of the list',
  about: 'How one goes on where the films end: more of the same, a leap to another time, and how far one is. Five ways.',
  group: 'Finding a talk',
  uses: { rests: '/study/talks?more=rests' },
  tile: { version: 'rests' },
  on: ['paper'],
  states: {
    'at rest': { shown: 13 },
    '25 shown': { shown: 25 },
    coming: { shown: 25, isComing: true },
    '2026 ends': { shown: 112 },
    '2025 begun': { shown: 124 },
    'from 2021': { from: '2021', shown: 356 },
    'nearly all': { shown: 440 },
    'the end': { shown: 449 },
    'a subject': { of: 'subject', shown: 25 },
    'short list': { of: 'short', shown: 12 },
    'short, all': { of: 'short', shown: 16 },
    'by itself': { shown: 13, comes: true },
  },
  ways: [
    ['at rest', '25 shown'],
    ['2026 ends', '2025 begun'],
    ['25 shown', 'from 2021'],
    ['nearly all', 'the end'],
    ['short list', 'short, all'],
  ],
  wide: 'page',
  versions: {
    rests: under(Rests),
    mist: under(FootMist),
    stream: under(FootStream),
    months: under(FootMonths),
    vessels: under(FootVessels),
  },
};
