import { Now } from '../tools/shared/article-end/Now.jsx';
import { UnderText } from '../tools/shared/article-end/UnderText.jsx';
import { DawnEnd } from './DawnEnd.jsx';
import { LampEnd } from './LampEnd.jsx';
import { LineEnd } from './LineEnd.jsx';
import { RingEnd } from './RingEnd.jsx';

const under = (End) => ({ slug, isHere, state, on, go }) => <UnderText End={End} slug={slug} isHere={isHere} />;

export default {
  part: ['articles/end'],
  tab: 'Light and movement',
  names: {
    now: 'As it is on the site',
    line: 'Written in one movement',
    lamp: 'A small light behind the words',
    dawn: 'The page grows light',
    ring: 'One ring, as on still water',
  },
  notes: {
    now: 'The blessing at the left with a short stroke under it, the name in small capitals, Save and Share across from them. To compare the others with.',
    line: 'The blessing is written from left to right. The pen goes on from its last letter in a fine gold line, which thins away until it is the name. Watch the small light that goes with the pen’s tip, and is gone when it arrives.',
    lamp: 'A soft light rises in the paper, as if a lamp were lit behind it, and the blessing and the name come in it. The light stays, very faint.',
    dawn: 'The paper grows lighter across the whole page, with a little rose under it, as the sky does before sunrise. It has no edge. The last words are breathed into it one after another, in one line with the name.',
    ring: 'The blessing is said, and from its last word a ring of light goes out over the page and is gone. The name comes as the ring passes. After that there are only the words.',
  },
  plays: ['before', 'english'],
  uses: { now: '/articles/profound-life-lessons-i-learnt-from-the-ocean' },
  on: ['paper'],
  wide: 'page',
  tile: { state: 'english', width: 1130 },
  states: {
    english: { slug: 'profound-life-lessons-i-learnt-from-the-ocean' },
    hindi: { slug: 'taming-the-monkey-mind-hindi' },
    'no-name': { slug: 'yoga-how-the-great-bhartiya-knowledge-system-unites' },
    before: { slug: 'profound-life-lessons-i-learnt-from-the-ocean', isHere: false },
  },
  ways: [['before', 'english']],
  versions: {
    now: under(Now),
    line: under(LineEnd),
    lamp: under(LampEnd),
    dawn: under(DawnEnd),
    ring: under(RingEnd),
  },
};
