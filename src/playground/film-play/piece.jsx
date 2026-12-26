import { Film } from '#components/talks/Film.jsx';

const talk = { id: 'authenticity-leads-to-bliss', title: 'Authenticity leads to bliss' };
/** A film that isn't begun, and doesn't begin: YouTube's player is no part of this. */
const film = { on: false, play: () => {} };

export default {
  title: 'Play sign on a film',
  about: 'The round sign to play, in the corner of a film’s still.',
  group: 'Films and playing',
  uses: '/talks',
  on: ['paper', 'night'],
  states: { 'at rest': {}, near: { as: 'hover' }, pressed: { as: 'hover active' }, 'by keyboard': { as: 'focus-visible' }, 'watched in part': { done: 40 } },
  ways: [['at rest', 'near'], ['near', 'pressed'], ['near', 'at rest']],
  wide: true,
  draw: ({ done }) => <div style={{ maxWidth: '36rem', marginInline: 'auto' }}><Film talk={talk} film={film} label="Play" done={done} soon /></div>,
};
