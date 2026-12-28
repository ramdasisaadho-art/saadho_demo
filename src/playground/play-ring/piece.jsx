import { PlayRing } from '#components/talks/PlayRing.jsx';
import { FineRing } from '#studies/talk/FineRing.jsx';

const words = { play: 'Play', pause: 'Pause', again: 'Play again' };
const GOLD = { '--ring': 'var(--ochre)', '--mark': 'var(--cream-light)', '--disc': 'color-mix(in srgb, var(--night-painted) 60%, transparent)' };

export default {
  part: ['talk/play-ring'],
  tab: 'The ring',
  names: { own: 'Gold ring with a bead' },
  notes: 'The bead goes round once in a talk and leaves its gold thread behind it. Press it: a ripple goes out, and the ring breathes as long as he speaks.',
  tile: { state: 'playing' },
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
      <PlayRing Face={FineRing} film={film} of={735} words={words} onPress={() => go(film.isPlaying ? 'paused' : 'playing')} />
    </div>
  ),
};
