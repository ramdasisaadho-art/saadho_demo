import { parse } from 'yaml';
import talksWords from '/content/site/talks.yaml?raw';
import { Film } from '#components/talks/Film.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import { HushMoon } from '#components/talks/next/HushMoon.jsx';
import { withFace } from '#lib/talks/faces.js';
import { HushDawn } from './HushDawn.jsx';
import { HushLeaf } from './HushLeaf.jsx';
import talks from './talks.json';

const words = parse(talksWords);
const context = { words, features: words.features };
const film = { on: false, play: () => {} };

/** A film as its page has it, over or not. YouTube's player is no part of this. */
const over = (Hush) => ({ isOver = true, of = 'goes on', go }) => {
  const { talk, next } = talks[of];
  return (
    <TalksContext.Provider value={context}>
      <div style={{ maxWidth: '44rem', marginInline: 'auto' }}>
        <Film talk={talk} film={film} label="Play" isOver={isOver} soon>
          {isOver && <Hush next={[{ ...next, talk: withFace(next.talk), href: `/talks/${next.talk.id}` }]} words={words} onAgain={() => go('at rest')} />}
        </Film>
      </div>
    </TalksContext.Provider>
  );
};

export default {
  part: ['talk/over'],
  tab: 'The next talk, on the video',
  names: { moon: 'His face in a round moon', dawn: 'Whole picture, title on it', leaf: 'Small picture beside the title' },
  notes: {
    moon: 'The video goes dark, there is a silence of some seconds, then his face rises in a circle beside the next title. Wait for it.',
    dawn: 'After the same silence the whole picture of the next talk comes to light, with its title on it. The fullest of the three.',
    leaf: 'After the same silence a small picture stands beside the title. The plainest: it is read like a page.',
  },
  uses: { moon: '/talks/the-mask-has-become-your-identity' },
  plays: ['at rest', 'over'],
  on: ['paper'],
  states: { over: {}, 'at rest': { isOver: false }, ...Object.fromEntries(Object.keys(talks).slice(1).map((of) => [of, { of }])) },
  ways: [['at rest', 'over']],
  wide: true,
  versions: { moon: over(HushMoon), dawn: over(HushDawn), leaf: over(HushLeaf) },
};
