import { parse } from 'yaml';
import talks from '/content/site/talks.yaml?raw';
import { NextLight } from '#studies/talk/NextLight.jsx';
import cases from '../tools/shared/afterCases.js';

const words = parse(talks);
/** Drawn anew for each talk, as its page would. */
const with_ = (look) => ({ of, go: _, state: __, ...props }) => (
  <div className="container" style={{ paddingBlock: '24px 72px' }}>
    <NextLight key={of} {...cases[of]} words={words} {...look} {...props} />
  </div>
);

export default {
  part: ['talk/after'],
  tab: 'Three windows',
  names: { under: 'Titles under them', first: 'The first stands open', within: 'Titles on the video' },
  notes: {
    under: 'Three videos of the same size, their titles on the paper below. Go near one: it opens, and the others grow narrow.',
    first: 'The first is open from the start, so it is clear which one comes next. The other two are only a glimpse.',
    within: 'The titles stand on the pictures, so each is one thing and it takes the least height. Look whether they can be read on every picture.',
  },
  about: 'What comes after a talk: three tall windows, a video in each. Touch one and it opens, the others step back.',
  uses: { under: '/study/talks/the-mask-has-become-your-identity?next=light' },
  on: ['paper', 'sand'],
  states: Object.fromEntries(Object.keys(cases).map((of) => [of, { of }])),
  wide: 'page',
  versions: { under: with_({}), first: with_({ first: true }), within: with_({ within: true }) },
};
