import { useEffect } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { ClaySun } from '#components/talks/ClaySun.jsx';
import { OpenCircle } from '#components/talks/OpenCircle.jsx';
import { PlayRing } from '#components/talks/PlayRing.jsx';
import '#components/talks/read/sheet/skies.css';
import { pageWords, talk } from '../tools/shared/talkToRead.js';
import { useClock } from '../tools/shared/useClock.js';
import { QuietArc, TwinStrokes, FoldedLeaf, InkLoop } from './drawings.jsx';
import './piece.css';

const faces = { current: OpenCircle, quiet: QuietArc, twin: TwinStrokes, sun: ClaySun, leaf: FoldedLeaf, ink: InkLoop };

function Button({ name, go, film, of = talk.seconds }) {
  const words = pageWords.read;
  const label = (action) => `${action} · ${piece.names[name]}`;
  return (
    <PlayRing
      Face={faces[name]}
      film={film}
      of={of}
      words={{ play: label(words.play), pause: label(words.pause), again: label(words.again) }}
      onPress={() => go(film.isPlaying ? 'paused' : 'playing')}
    />
  );
}

const sky = (on) => on === 'night' ? 'night' : 'day';

function Compare({ on, go, state, ...film }) {
  return (
    <div className="play-circles play-circles--compare" data-sky={sky(on)}>
      {Object.keys(faces).map((name) => (
        <div className="play-circles__sample" key={name}>
          <Button name={name} film={film} go={go} />
          <span className="t-body-s">{piece.names[name]}</span>
        </div>
      ))}
    </div>
  );
}

/* The reader's arrows set the scale around an individual drawing. In the study they
   jump to either end of the talk so the bead can be seen at its other positions. */
function Row({ name, on, go, film, of }) {
  return (
    <div className="play-circles play-circles--row" data-sky={sky(on)}>
      <button type="button" className="play-circles__step" aria-label="Start of talk" onClick={() => go('ready')}>
        <ArrowIcon step className="play-circles__arrow play-circles__arrow--back" />
      </button>
      <Button name={name} film={film} go={go} of={of} />
      <button type="button" className="play-circles__step" aria-label="End of talk" onClick={() => go('stopped')}>
        <ArrowIcon step className="play-circles__arrow" />
      </button>
    </div>
  );
}

const betweenArrows = (name) => ({ on, go, state, ...film }) => <Row name={name} on={on} go={go} film={film} />;

const SAMPLE_SECONDS = 24;

/** Only a press starts the short silent talk. The playground's stills and slow
 * motion can hold the same frame for as long as someone wants to look at it. */
function useSunPreview(state, film, go) {
  const { film: clock, goTo } = useClock(SAMPLE_SECONDS, { smooth: true });
  const live = clock.isOn || clock.isOver;
  useEffect(() => {
    if (!live) return;
    if (clock.isOver) go('stopped');
    else if (state === (clock.isPlaying ? 'playing' : 'paused')) return;
    // The tools have taken over, or playback has finished.
    goTo(0);
  }, [live, state, clock.isPlaying, clock.isOver, goTo, go]);

  const press = (next) => {
    const start = SAMPLE_SECONDS * ((film.second ?? 0) / talk.seconds);
    if (next === 'playing') clock.play(live ? undefined : start);
    else if (next === 'paused' && live) clock.pause();
    else if (next === 'paused') goTo(start, { isOn: true });
    else goTo(0);
    go(next);
  };
  return { go: press, film: live ? clock : film, of: live ? SAMPLE_SECONDS : talk.seconds };
}

function Sun({ on, go, state, ...film }) {
  const preview = useSunPreview(state, film, go);
  return <Row name="sun" on={on} {...preview} />;
}

// A little over halfway through, the bead rests to the left as in the reference.
const second = talk.seconds * .55;
const piece = {
  part: ['talk/play-ring'],
  tab: 'Five variations of the open circle',
  names: { compare: 'Side by side', current: 'The one before', quiet: 'Quiet Arc', twin: 'Twin Strokes', sun: 'Clay Sun', leaf: 'Folded Leaf', ink: 'Ink Loop' },
  about: 'The play button in the talk reader. Press to try the motion in silence.',
  notes: {
    compare: 'Press any button to switch all six together. Choose a drawing to see it between the reader’s arrows.',
    current: 'The button the site had before. Several dry strokes circle a dark triangle.',
    quiet: 'One tapered line and a soft clay triangle leave more paper around the play sign.',
    twin: 'Two separate strokes frame a broad play sign. A sliver of gold shows along its edge.',
    sun: 'The button on the site. Press to open the triangle into two strokes. Pause to hold the gold bead in place. The arrows take you to the start and end of a silent 24-second preview.',
    leaf: 'Two folds of colour form the play sign. A fine line of paper separates them.',
    ink: 'A hollow triangle gives the brush more room. Gold picks out the lower edge.',
  },
  uses: { sun: '/talks/the-mask-has-become-your-identity' },
  on: ['paper', 'night'],
  plays: null,
  states: {
    paused: { isOn: true, second },
    playing: { isOn: true, isPlaying: true, second },
    ready: {},
    stopped: { isOver: true },
    waiting: { isOn: true, isWaiting: true, second },
    pressed: { isOn: true, second, as: 'active' },
    focused: { isOn: true, second, as: 'focus-visible' },
  },
  ways: [['paused', 'playing'], ['playing', 'paused'], ['ready', 'playing'], ['playing', 'stopped'], ['stopped', 'playing'], ['paused', 'waiting'], ['waiting', 'playing']],
  versions: {
    compare: Compare,
    current: betweenArrows('current'),
    quiet: betweenArrows('quiet'),
    twin: betweenArrows('twin'),
    sun: Sun,
    leaf: betweenArrows('leaf'),
    ink: betweenArrows('ink'),
  },
};

export default piece;
