import { parse } from 'yaml';
import talks from '/content/site/talks.yaml?raw';
import { NextLight } from '#studies/talk/NextLight.jsx';
import cases from './cases.json';

const words = parse(talks);
/** Drawn anew for each talk, as its page would. */
const with_ = (look) => ({ of, go: _, state: __, ...props }) => (
  <div className="container" style={{ paddingBlock: '24px 72px' }}>
    <NextLight key={of} {...cases[of]} words={words} {...look} {...props} />
  </div>
);

export default {
  title: 'Next: three windows of film',
  about: 'What comes after a talk: three tall windows of film. Touch one and it opens, the others step back.',
  group: 'After a talk',
  uses: { under: '/study/talks/the-mask-has-become-your-identity?next=light' },
  on: ['paper', 'sand'],
  states: Object.fromEntries(Object.keys(cases).map((of) => [of, { of }])),
  wide: 'page',
  versions: { under: with_({}), first: with_({ first: true }), within: with_({ within: true }) },
};
