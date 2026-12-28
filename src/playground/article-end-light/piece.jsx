import { RingEnd } from '#components/articles/look/RingEnd.jsx';
import { DawnEnd } from '#studies/article/light/DawnEnd.jsx';
import { LampEnd } from '#studies/article/light/LampEnd.jsx';
import { LineEnd } from '#studies/article/light/LineEnd.jsx';
import { Now } from '../tools/shared/article-end/Now.jsx';
import { UnderText } from '../tools/shared/article-end/UnderText.jsx';

const under = (End) => ({ slug, isHere }) => <UnderText End={End} slug={slug} isHere={isHere} />;

/** The site's end before the ring. */
const Edges = (given) => <Now {...given} design="edges" />;

export default {
  part: ['articles/end'],
  tab: 'Light and movement',
  names: {
    ring: 'One ring, as on still water',
    line: 'Written in one movement',
    lamp: 'A small light behind the words',
    dawn: 'The page grows light',
    edges: 'A short stroke, as it was before',
  },
  notes: {
    ring: 'The blessing is there at once, and from its last word a ring of light goes out over the page and is gone. The name comes as the ring passes. After that there are only the words.',
    line: 'The blessing is written from left to right. The pen goes on from its last letter in a fine gold line, which thins away until it is the name. Watch the small light that goes with the pen’s tip, and is gone when it arrives.',
    lamp: 'A soft light rises in the paper, as if a lamp were lit behind it, and the blessing and the name come in it. The light stays, very faint.',
    dawn: 'The paper grows lighter across the whole page, with a little rose under it, as the sky does before sunrise. It has no edge. The last words are breathed into it one after another, in one line with the name.',
    edges: 'The blessing at the left with a short stroke under it, the name in small capitals, Save and Share across from them. The site had it before the ring.',
  },
  plays: ['before', 'english'],
  uses: {
    ring: '/articles/profound-life-lessons-i-learnt-from-the-ocean',
    line: '/study/articles/profound-life-lessons-i-learnt-from-the-ocean?end=line',
    lamp: '/study/articles/profound-life-lessons-i-learnt-from-the-ocean?end=lamp',
    dawn: '/study/articles/profound-life-lessons-i-learnt-from-the-ocean?end=dawn',
    edges: '/study/articles/profound-life-lessons-i-learnt-from-the-ocean?end=edges',
  },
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
    ring: under(RingEnd),
    line: under(LineEnd),
    lamp: under(LampEnd),
    dawn: under(DawnEnd),
    edges: under(Edges),
  },
};
