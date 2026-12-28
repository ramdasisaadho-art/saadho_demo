import { PlayInk } from './PlayInk.jsx';
import { PlayLamp } from './PlayLamp.jsx';
import { PlayMoon } from './PlayMoon.jsx';
import { PlayStrings } from './PlayStrings.jsx';
import { PlayWater } from './PlayWater.jsx';

const words = { play: 'Play', pause: 'Pause', again: 'Play again' };
/** On the evening's sky, as today's ring has it there; by day each wears its own clay. */
const GOLD = { '--ring': 'var(--ochre)', '--mark': 'var(--cream-light)' };

/** So that its light is whole in a small picture too. */
const ROOM = '26px';
const drawn = (Button) => ({ go, state, on, size, ...film }) => (
  <div style={{ ...(on === 'night' && GOLD), '--size': size, padding: ROOM }}>
    <Button film={film} of={735} words={words} onPress={() => go(film.isPlaying ? 'paused' : 'playing')} />
  </div>
);

export default {
  part: ['talk/play-ring'],
  uses: {},
  tab: 'Five play buttons',
  names: {
    strings: 'Two strings, one drawn aside',
    ink: 'Ink that runs out',
    moon: 'A moon that fills',
    lamp: 'A flame that rises',
    water: 'A vessel that fills',
  },
  notes: {
    strings: 'The quietest: only lines, with no round shape behind them. Watch the string at a press: it is let go and rings until it is still, and to pause it is drawn aside again.',
    ink: 'The boldest, and the only one that is dark all over while he speaks. Watch the ink run out from the sign and leave two strokes of the paper free, and draw together again.',
    moon: 'The moon itself says how far the talk is: new at its beginning, full at its end. Watch the sign halfway: it is a small full moon before it parts in two.',
    lamp: 'The warmest, and the only one with a picture in it: a clay lamp. Watch the flame get up at a press and become two; they go on moving as long as he speaks.',
    water: 'The sign is a vessel, and the talk fills it. Watch the water at a press: it sways as the one vessel becomes two, and comes to rest.',
  },
  tile: { state: 'playing' },
  on: ['paper', 'night'],
  states: {
    'not begun': {},
    near: { as: 'hover' },
    pressed: { as: 'hover active' },
    'waited for': { isOn: true, isWaiting: true },
    playing: { isOn: true, isPlaying: true, second: 270 },
    'further on': { isOn: true, isPlaying: true, second: 560 },
    paused: { isOn: true, second: 270 },
    over: { isOver: true },
    large: { isOn: true, isPlaying: true, second: 270, size: '72px' },
  },
  ways: [['not begun', 'waited for'], ['waited for', 'playing'], ['playing', 'paused'], ['paused', 'playing'], ['playing', 'further on'], ['playing', 'over'], ['over', 'playing']],
  versions: { strings: drawn(PlayStrings), ink: drawn(PlayInk), moon: drawn(PlayMoon), lamp: drawn(PlayLamp), water: drawn(PlayWater) },
};
