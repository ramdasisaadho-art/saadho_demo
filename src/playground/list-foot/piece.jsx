import { useState } from 'react';
import { FootRests } from '#sections/Talks/more/rests/FootRests.jsx';
import { RestMarks } from '#sections/Talks/more/rests/RestMarks.jsx';
import { FootMist } from './FootMist.jsx';
import { FootMonths } from './FootMonths.jsx';
import { FootOfList } from './FootOfList.jsx';
import { FootStream } from './FootStream.jsx';
import { FootVessels } from './FootVessels.jsx';

/** Here nothing is remembered of the switch, and it is off: on, the videos would come until the foot is out of sight. */
function Rests({ hasSwitch, ...way }) {
  const [isOn, set] = useState(false);
  return <FootRests {...way} bySelf={hasSwitch ? { isOn, set } : undefined} />;
}

Rests.Marks = RestMarks;

const under = (Foot) => ({ go, state, on, ...props }) => <FootOfList Foot={Foot} {...props} />;

export default {
  part: ['talks/foot'],
  tab: 'How one goes on',
  names: {
    rests: 'Videos come, then the next name',
    mist: 'The next videos wait in mist',
    stream: 'A stream through the years',
    months: 'Months in line, the next one large',
    vessels: 'A vessel for each year fills',
  },
  notes: {
    rests: 'The next month’s name rests in the middle, large; press it and its videos come over it. Then the next name stands there. On the page a switch under it lets them come by themselves; then you hardly ever get to see it.',
    mist: 'The next videos are there already, half hidden in mist. You see what will come; watch the mist draw away as you press.',
    stream: 'All the years as one painted stream, broad where there are many talks. A flame shows where you are; press anywhere on the stream to go there.',
    months: 'The months stand in a line like words to read, the next one large. Watch the line turn as a month is taken.',
    vessels: 'Each year is a vessel, and gold rises in the one you are in. Go near it: it shows how much one press will bring.',
  },
  shows: '.foot-of-list__foot > *',
  uses: { rests: '/talks' },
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
    'with the switch': { shown: 13, hasSwitch: true },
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
