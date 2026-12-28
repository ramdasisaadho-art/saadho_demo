import { FlameBetween } from './FlameBetween.jsx';
import { FullStop } from './FullStop.jsx';
import { Now } from '../tools/shared/article-end/Now.jsx';
import { OpenTurn } from './OpenTurn.jsx';
import { TwoStrokes } from './TwoStrokes.jsx';
import { UnderText } from '../tools/shared/article-end/UnderText.jsx';

const under = (End) => ({ slug, isHere }) => <UnderText End={End} slug={slug} isHere={isHere} />;

export default {
  part: ['articles/end'],
  tab: 'One small sign',
  names: {
    now: 'As it is on the site',
    stop: 'One round dot, like a full stop',
    turn: 'A small open circle beside the words',
    strokes: 'Two upright strokes after the name',
    flame: 'A small flame between the words',
  },
  notes: {
    now: 'The blessing with the name under it, Save and Share across from them. As one gets there a ring of light goes out from the last word and is gone. To compare the others with.',
    stop: 'The brush touches the paper once, in the middle: the full stop of the whole article. The blessing and the name come under it. Watch the dot spread from where the tip came down.',
    turn: 'A circle no larger than a thumb, drawn in one turn and left open. The blessing and the name stand beside it, Save and Share across. Watch it go round: it is full where it begins, and its last hairs part.',
    strokes: 'The blessing and the name on one line, and after them two upright strokes, as old Sanskrit manuscripts close a verse (॥). Here the words come first, and then the brush closes them, one stroke after the other.',
    flame: 'The gold flame that is already on the site, small, with the blessing on its left and the name on its right. It rises from its foot, and then the words come. Where an article has no name, the blessing stands under it.',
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
    stop: under(FullStop),
    turn: under(OpenTurn),
    strokes: under(TwoStrokes),
    flame: under(FlameBetween),
  },
};
