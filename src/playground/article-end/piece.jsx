import { AlonePair } from './AlonePair.jsx';
import { DownSteps } from './DownSteps.jsx';
import { Now } from '../tools/shared/article-end/Now.jsx';
import { PaleBlessing } from './PaleBlessing.jsx';
import { ThreeBreaths } from './ThreeBreaths.jsx';
import { UnderText } from '../tools/shared/article-end/UnderText.jsx';

const under = (End) => ({ slug, isHere, state, on, go }) => <UnderText End={End} slug={slug} isHere={isHere} />;

export default {
  part: ['articles/end'],
  tab: 'Set in letters',
  names: {
    now: 'As it is on the site',
    alone: 'A long pause, then the name',
    breaths: 'Three words, three breaths',
    pale: 'The blessing large and pale',
    steps: 'Down four steps',
  },
  notes: {
    now: 'The blessing with the name under it, Save and Share across from them. As one gets there a ring of light goes out from the last word and is gone. To compare the others with.',
    alone: 'The text ends, and for a while there is nothing. Then the blessing, small, in the middle, and a breath later the name, which is the larger of the two. Save and Share wait far below.',
    breaths: 'The blessing is as wide as the text, each word in a place of its own, and they come as slowly as one says them. The name stands under the middle one, Save and Share out at the two edges.',
    pale: 'The blessing fills the width of the text in very large, pale letters, as if it were in the paper. The name stands close at its feet, small and dark: nothing is on it, so both are easy to read. Watch the pale words come up like light.',
    steps: 'Each word stands a step lower and further in than the one before, and the last step is the name: old letters were closed like this. Save and Share are in the corner that stays free, and on a phone under it all.',
  },
  plays: ['before', 'english'],
  uses: { now: '/articles/profound-life-lessons-i-learnt-from-the-ocean' },
  on: ['paper'],
  wide: 'page',
  tile: { state: 'english', width: 1130 },
  states: {
    english: { slug: 'profound-life-lessons-i-learnt-from-the-ocean' },
    hindi: { slug: 'taming-the-monkey-mind-hindi' },
    'no-name': { slug: 'yoga-how-the-great-bhartiya-knowledge-system-unites' },
    before: { slug: 'profound-life-lessons-i-learnt-from-the-ocean', isHere: false },
  },
  ways: [['before', 'english']],
  versions: {
    now: under(Now),
    alone: under(AlonePair),
    breaths: under(ThreeBreaths),
    pale: under(PaleBlessing),
    steps: under(DownSteps),
  },
};
