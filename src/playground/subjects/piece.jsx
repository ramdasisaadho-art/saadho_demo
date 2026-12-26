import { Faces } from './Faces.jsx';
import { Letters } from './Letters.jsx';
import { Path } from './Path.jsx';
import { Places } from './Places.jsx';
import { SubjectsPage } from './SubjectsPage.jsx';
import { Thread } from './Thread.jsx';

const drawn = (Way) => ({ on, step, picked }) => <SubjectsPage key={on} Way={Way} on={on} step={step} picked={picked} />;

export default {
  title: 'Ways to choose a subject',
  about: 'Five ways the row of subjects over the films opens to all of them. The first is what the site has now.',
  group: 'Finding a talk',
  uses: { places: '/talks' },
  tile: { ends: '.subjects-page__films .card-details' },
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
