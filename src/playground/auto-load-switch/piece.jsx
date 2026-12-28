import { BySelfSwitch } from '#sections/Talks/more/BySelfSwitch.jsx';
import { TrackSwitch } from '#studies/icons/TrackSwitch.jsx';
import { pageWords } from '../tools/shared/talkToRead.js';

const turn = (go) => (next) => go(next ? 'on' : 'off');

export default {
  part: ['talks/foot'],
  tab: 'Automatic loading',
  names: { brush: 'Clay and gold', track: 'Plain track' },
  about: 'Try the switch here without changing how the Talks page loads.',
  notes: {
    brush: 'A wash of clay fills the brush outline and the bead catches a little gold.',
    track: 'As it was before: the round bead slides to the right when automatic loading is on.',
  },
  uses: { brush: '/talks', track: '/study/talks?autoload=track' },
  on: ['paper'],
  plays: ['off', 'on'],
  states: { off: {}, on: { isOn: true }, focused: { as: 'focus-visible' }, pressed: { as: 'active' } },
  ways: [['off', 'on'], ['on', 'off']],
  versions: {
    brush: ({ go, isOn = false }) => <BySelfSwitch words={pageWords} isOn={isOn} set={turn(go)} />,
    track: ({ go, isOn = false }) => (
      <button type="button" role="switch" aria-checked={isOn} className="by-self-switch t-meta" onClick={() => turn(go)(!isOn)}>
        <TrackSwitch />
        {pageWords.foot.bySelf}
      </button>
    ),
  },
};
