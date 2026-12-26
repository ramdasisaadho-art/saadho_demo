import { parse } from 'yaml';
import talksWords from '/content/site/talks.yaml?raw';
import { Film } from '#components/talks/Film.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import { HushDawn } from './HushDawn.jsx';
import { HushLeaf } from './HushLeaf.jsx';
import { HushMoon } from './HushMoon.jsx';
import talks from './talks.json';

const all = parse(talksWords);
const words = { ...all, talk: { again: 'Again', ...all.talk } };
const context = { words, features: words.features };
const film = { on: false, play: () => {} };

/** A film as its page has it, over or not. YouTube's player is no part of this. */
const over = (Hush) => ({ isOver = true, of = 'goes on', go }) => {
  const { talk, next } = talks[of];
  return (
    <TalksContext.Provider value={context}>
      <div style={{ maxWidth: '44rem', marginInline: 'auto' }}>
        <Film talk={talk} film={film} label="Play" isOver={isOver} soon>
          {isOver && <Hush next={{ ...next, href: `/talks/${next.talk.id}` }} onAgain={() => go('at rest')} />}
        </Film>
      </div>
    </TalksContext.Provider>
  );
};

export default {
  about: 'After a film: dusk, one ripple, a silence, then the next film in its place. Nothing plays by itself.',
  on: ['paper'],
  states: { over: {}, 'at rest': { isOver: false }, ...Object.fromEntries(Object.keys(talks).slice(1).map((of) => [of, { of }])) },
  ways: [['at rest', 'over']],
  wide: true,
  versions: { moon: over(HushMoon), dawn: over(HushDawn), leaf: over(HushLeaf) },
};
