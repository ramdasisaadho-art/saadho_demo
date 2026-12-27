import { ValleyNight } from '#components/talks/read/valley/ValleyNight.jsx';
import { ByHand } from './ByHand.jsx';
import { UnderFilm } from './UnderFilm.jsx';
import './alone.css';

/** The hour of a state, for what is led by hand. */
const hourOf = ({ at, isNight }) => at ?? (isNight ? 1 : 0);

export default {
  part: ['talk/reading'],
  tab: 'The valley, from day to night',
  names: {
    film: 'Under a film, by play and pause',
    alone: 'The painting alone',
    hand: 'Led by hand, hour by hour',
  },
  about: 'The footer’s painting goes into the evening as the film begins, and back into the day when it is paused.',
  notes: {
    film: 'As it is where one reads what is said, with a still for the film: press play, and in fourteen seconds the light goes and a lamp is lit in the hall. Pause it on the way, and the evening turns back from where it is.',
    alone: 'Nothing stands over it, so here the painting itself can be judged. Look at the snow, which keeps the sun longest, and at the hall once its lamp is lit.',
    hand: 'Pull the slider and the evening stops at any hour. Each of them should be a picture of its own: rose snow in the middle, and soon after it the first small flame.',
  },
  uses: '/talks/the-mask-has-become-your-identity',
  tile: { state: 'night' },
  on: ['paper'],
  wide: 'page',
  screen: true,
  states: {
    day: {},
    golden: { at: 0.24 },
    rose: { at: 0.49 },
    dusk: { at: 0.74 },
    night: { isNight: true },
  },
  ways: [['day', 'night'], ['night', 'day']],
  versions: {
    film: ({ go, state, on, ...hour }) => <UnderFilm {...hour} onPress={() => go(hour.isNight ? 'day' : 'night')} />,
    alone: ({ go, state, on, ...hour }) => (
      <div className="valley-night-alone">
        <ValleyNight {...hour} isSoon />
      </div>
    ),
    hand: ({ go, state, on, ...hour }) => <ByHand at={hourOf(hour)} />,
  },
};
