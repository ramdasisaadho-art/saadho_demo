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
    film: 'Under a video, by play and pause',
    alone: 'The painting alone',
    hand: 'Led by hand, hour by hour',
  },
  about: 'The footer’s painting goes into the evening as the video begins, and back into the day when it is paused.',
  notes: {
    film: 'As it is where one reads what is said, with a still for the video: press play, and within four seconds the light goes, over one rose hour into the night, and a lamp is lit in the hall. Pause it on the way, and the evening turns back from where it is.',
    alone: 'Nothing stands over it, so here the painting itself can be judged. Look at the snow, which keeps the sun longest, and at the lamp, the moon and the stars, which come by themselves once it is dark enough.',
    hand: 'Pull the slider and the evening stops at any hour, also at two the quick one has no time for: golden late light, and the blue hour after the rose. Each of them should be a picture of its own. Soon after the rose the lamp is lit, by itself.',
  },
  uses: '/talks/the-mask-has-become-your-identity',
  tile: { state: 'night' },
  on: ['paper'],
  wide: 'page',
  screen: true,
  states: {
    day: {},
    late: { at: 0.12 },
    rose: { at: 0.45 },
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
