import { PlayRing } from '#components/talks/PlayRing.jsx';

const words = { play: 'Play', pause: 'Pause', again: 'Play again' };
const GOLD = { '--ring': 'var(--ochre)', '--mark': 'var(--cream-light)', '--disc': 'color-mix(in srgb, var(--night-painted) 60%, transparent)' };

export default {
  title: 'Play and pause ring',
  about: 'Plays and pauses a talk, in gold for the night. Its bead goes round once in a talk.',
  group: 'Films and playing',
  uses: '/study/talks/the-mask-has-become-your-identity?read=dusk',
  on: ['night', 'dark', 'painting'],
  states: {
    'not begun': {},
    near: { as: 'hover' },
    'waited for': { isOn: true, isWaiting: true },
    playing: { isOn: true, isPlaying: true, second: 270 },
    'further on': { isOn: true, isPlaying: true, second: 560 },
    paused: { isOn: true, second: 270 },
    over: { isOver: true },
  },
  ways: [['not begun', 'waited for'], ['waited for', 'playing'], ['playing', 'paused'], ['playing', 'further on'], ['playing', 'over']],
  draw: ({ go, state, ...film }) => (
    <div style={GOLD}>
      <PlayRing film={film} of={735} words={words} onPress={() => go(film.isPlaying ? 'paused' : 'playing')} />
    </div>
  ),
};
