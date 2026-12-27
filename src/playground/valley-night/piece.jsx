import { ByHand } from './ByHand.jsx';
import { UnderFilm } from './UnderFilm.jsx';
import { ValleyNight } from './ValleyNight.jsx';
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
