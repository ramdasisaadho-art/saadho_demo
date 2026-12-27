import { Film } from '#components/talks/Film.jsx';

const talk = { id: 'authenticity-leads-to-bliss', title: 'Authenticity leads to bliss' };
/** A film that isn't begun, and doesn't begin: YouTube's player is no part of this. */
const film = { on: false, play: () => {} };

export default {
  part: ['talks/play-sign', 'talk/play-sign'],
  tab: 'The sign',
  names: { own: 'Dark glass, cream sign' },
  notes: 'The same on every video of the site. Go near it: the dark glass turns to clay, and the sign leans on a little.',
  uses: '/talks',
  tile: { width: 352 },
  on: ['paper', 'night'],
  states: { 'at rest': {}, near: { as: 'hover' }, pressed: { as: 'hover active' }, 'by keyboard': { as: 'focus-visible' }, 'watched in part': { done: 40 } },
  ways: [['at rest', 'near'], ['near', 'pressed'], ['near', 'at rest']],
  wide: true,
  draw: ({ done }) => <div style={{ maxWidth: '19rem', marginInline: 'auto' }}><Film talk={talk} film={film} label="Play" done={done} soon /></div>,
};
