import { parse } from 'yaml';
import talksWords from '/content/site/talks.yaml?raw';
import { Film } from '#components/talks/Film.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import HushDawn from '#components/talks/next/HushDawn.jsx';
import { withFace } from '#lib/talks/faces.js';
import { HushLeaf } from './HushLeaf.jsx';
import { HushMoon } from './HushMoon.jsx';
import talks from './talks.json';

const words = parse(talksWords);
const context = { words, features: words.features };
/** A film as its page has it, over or not. YouTube's player is no part of this. */
const over = (Hush) => {
  // What the site fetches is given here
  const ends = Object.fromEntries(
    Object.entries(talks).map(([of, { next }]) => [of, (given) => <Hush {...given} next={next && { ...next, talk: withFace(next.talk), href: `/talks/${next.talk.id}` }} />]),
  );
  return ({ isOver = true, of = 'goes on', go }) => (
    <TalksContext.Provider value={context}>
      <div style={{ maxWidth: '44rem', marginInline: 'auto' }}>
        <Film talk={talks[of].talk} film={{ on: false, isOver, play: () => go(isOver ? 'at rest' : 'over') }} label="Play" AtEnd={ends[of]} soon />
      </div>
    </TalksContext.Provider>
  );
};

export default {
  part: ['talk/over'],
  tab: 'The next talk, on the video',
  names: { dawn: 'Whole picture, title on it', moon: 'His face in a round moon', leaf: 'Small picture beside the title' },
  notes: {
    dawn: 'The video goes dark, there is a silence of some seconds, then the whole picture of the next talk comes to light, with its title on it. Wait for it. Every video of the site ends so.',
    moon: 'After the same silence his face rises in a circle beside the next title.',
    leaf: 'After the same silence a small picture stands beside the title. The plainest: it is read like a page.',
  },
  uses: { dawn: ['/talks', '/talks?q=bhakti', '/talks/the-mask-has-become-your-identity', '/talks/the-mask-has-become-your-identity?theater'], moon: {}, leaf: {} },
  plays: ['at rest', 'over'],
  on: ['paper'],
  states: { over: {}, 'at rest': { isOver: false }, ...Object.fromEntries(Object.keys(talks).slice(1).map((of) => [of, { of }])) },
  ways: [['at rest', 'over']],
  wide: true,
  versions: { dawn: over(HushDawn), moon: over(HushMoon), leaf: over(HushLeaf) },
};
