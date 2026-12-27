import { Faces } from './Faces.jsx';
import { Letters } from './Letters.jsx';
import { Path } from './Path.jsx';
import { Places } from './Places.jsx';
import { SubjectsPage } from './SubjectsPage.jsx';
import { Thread } from './Thread.jsx';

const drawn = (Way) => ({ on, step, picked }) => <SubjectsPage key={on} Way={Way} on={on} step={step} picked={picked} />;

export default {
  part: ['talks/all-subjects'],
  tab: 'Ways to open them',
  names: {
    places: 'Five groups, one unfolds',
    path: 'Step by step',
    thread: 'One long line to slide',
    letters: 'A to Z',
    faces: 'A video for each subject',
  },
  notes: {
    places: 'The words become five groups, and the one you press unfolds under them, a line for each topic.',
    path: 'You go one step at a time: the group you press moves to the front, and what is in it follows on the same line. Then the way back is to close it.',
    thread: 'All subjects on one long line that you slide; the five groups under it say where you are. It takes only two lines, but you never see all.',
    letters: 'From A to Z: for one who knows the word. One who doesn’t know what to look for finds nothing here.',
    faces: 'The videos below turn into the subjects, a picture for each. The most to look at, and it fills the page.',
  },
  shows: '.subjects-page__chooser, .subjects-page__films.is-given',
  tile: { state: 'opened', width: 800 },
  about: 'Five ways the row of subjects over the videos opens to all of them. The first is what the site has now.',
  uses: { places: '/talks' },
  on: ['paper', 'painting', 'sand'],
  states: {
    'at rest': {},
    opened: { step: 'opened' },
    'a step further': { step: 'further' },
    'with the most words': { step: 'most' },
    'Grief chosen': { picked: 'grief' },
    'opened again': { picked: 'grief', step: 'opened' },
  },
  ways: [['at rest', 'opened'], ['opened', 'at rest'], ['opened', 'a step further'], ['a step further', 'Grief chosen'], ['Grief chosen', 'opened again']],
  versions: { places: drawn(Places), path: drawn(Path), thread: drawn(Thread), letters: drawn(Letters), faces: drawn(Faces) },
  wide: 'page',
};
