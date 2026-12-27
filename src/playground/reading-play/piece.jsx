import { OpenCircle } from '#components/talks/OpenCircle.jsx';
import { PlayRing } from '#components/talks/PlayRing.jsx';
import '#components/talks/read/sheet/skies.css';
import { ClaySeal } from '#studies/talk/ClaySeal.jsx';
import { pageWords, talk } from '../tools/shared/talkToRead.js';
import './piece.css';

const draw = (Face) => ({ go, state, on, ...film }) => {
  const next = film.second ? (film.isPlaying ? 'held' : 'later') : (film.isPlaying ? 'paused' : 'playing');
  return (
    <div className="reading-play" data-sky={on === 'night' ? 'dusk' : 'valley'}>
      <PlayRing Face={Face} film={film} of={talk.seconds} words={pageWords.read} onPress={() => go(next)} />
    </div>
  );
};

export default {
  part: ['talk/play-ring'],
  tab: 'Open Circle and Clay Seal',
  names: { circle: 'Open Circle', seal: 'Clay Seal' },
  about: 'The play button between the arrows under the talk. Press it here to play or pause in silence.',
  notes: {
    circle: 'The gold dot holds your place while paused. Watch the two strokes as the talk ends. They meet in a square, then the play sign returns.',
    seal: 'The seal straightens as you press play. A gold mark travels along the lower edge and glows where you pause. The last two strokes leave a small square before the seal tips back.',
  },
  uses: {
    circle: '/talks/the-mask-has-become-your-identity',
    seal: '/study/talks/the-mask-has-become-your-identity?read=clay-seal',
  },
  on: ['paper', 'night'],
  plays: ['ready', 'playing'],
  states: {
    ready: {},
    playing: { isOn: true, isPlaying: true },
    paused: { isOn: true },
    stopped: { isOver: true },
    waiting: { isOn: true, isWaiting: true },
    later: { isOn: true, isPlaying: true, second: 270 },
    held: { isOn: true, second: 270 },
    pressed: { as: 'active' },
    focused: { as: 'focus-visible' },
  },
  ways: [['ready', 'playing'], ['playing', 'paused'], ['paused', 'playing'], ['playing', 'stopped'], ['stopped', 'playing'], ['ready', 'waiting'], ['waiting', 'playing'], ['playing', 'later'], ['later', 'held']],
  versions: { circle: draw(OpenCircle), seal: draw(ClaySeal) },
};
