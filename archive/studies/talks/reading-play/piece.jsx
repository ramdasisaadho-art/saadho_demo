import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { pageWords, talk } from '../tools/shared/talkToRead.js';
import { PlayMark } from './PlayMark.jsx';
import './piece.css';

// The surrounding marks give the drawing its actual scale and spacing. Only
// the middle control is live in this study. A press previews the other state.
const show = (design) => ({ go, on, playing = false }) => (
  <div className="reading-play" data-ground={on}>
    <TalkStill talk={talk} soon />
    <div className="reading-play__row">
      <span aria-hidden="true"><PenIcon name="search" /></span>
      <span className="reading-play__prev" aria-hidden="true"><ArrowIcon /></span>
      <button
        type="button"
        className="reading-play__button"
        aria-label={playing ? pageWords.read.pause : pageWords.read.play}
        onClick={() => go(playing ? 'paused' : 'playing')}
      >
        <PlayMark design={design} playing={playing} />
      </button>
      <span aria-hidden="true"><ArrowIcon /></span>
      <span className="t-body-s" aria-hidden="true" lang="hi">{pageWords.subjects.hi}</span>
    </div>
  </div>
);

export default {
  part: ['talk/play-ring'],
  tab: 'Painted play signs',
  about: 'Try the centre button under the still. It switches between play and pause without starting the film.',
  names: {
    lotus: 'Lotus',
    seal: 'Clay seal',
    valley: 'Valley sunrise',
    ribbon: 'Three strokes',
  },
  notes: {
    lotus: 'The play sign takes the place of the middle petal. The outer petals open as you press.',
    seal: 'A cream sign cut into a square of clay. The stamp straightens when the talk starts.',
    valley: 'The sun lifts over two painted ridges, picking up the mountains below the words.',
    ribbon: 'Three strokes leave the paper open in the middle. The whole triangle gives way to two marks.',
  },
  on: ['paper', 'night'],
  tile: { width: 360 },
  states: { paused: {}, playing: { playing: true }, pressed: { as: 'active' }, focused: { as: 'focus-visible' } },
  ways: [['paused', 'playing'], ['playing', 'paused'], ['paused', 'pressed'], ['pressed', 'playing']],
  versions: { lotus: show('lotus'), seal: show('seal'), valley: show('valley'), ribbon: show('ribbon') },
};
