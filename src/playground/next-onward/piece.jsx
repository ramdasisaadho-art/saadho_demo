import { parse } from 'yaml';
import talks from '/content/site/talks.yaml?raw';
import { NextOnward } from '#studies/talk/NextOnward.jsx';
import cases from '../tools/shared/afterCases.js';

const words = parse(talks);
/** Drawn anew for each talk, as its page would. */
const looking = (look) => ({ of }) => (
  <div className="container" style={{ paddingBlock: '8px 72px' }}>
    <NextOnward key={of} {...cases[of]} words={words} look={look} />
  </div>
);

export default {
  part: ['talk/after'],
  tab: 'One large film',
  names: { melts: 'Film melts into the paper', beside: 'Title beside the film', over: 'Title on the film' },
  about: 'What comes after a talk: one film, large, and why. A part of a longer talk shows its place in it.',
  uses: { melts: '/study/talks/the-mask-has-become-your-identity?next=onward' },
  on: ['paper', 'sand'],
  states: Object.fromEntries(Object.keys(cases).map((of) => [of, { of }])),
  wide: 'page',
  versions: { melts: looking('melts'), beside: looking('beside'), over: looking('over') },
};
