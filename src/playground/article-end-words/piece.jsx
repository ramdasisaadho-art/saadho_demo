import { InMargin } from './InMargin.jsx';
import { LastLine } from './LastLine.jsx';
import { Now } from '../tools/shared/article-end/Now.jsx';
import { OneLine } from './OneLine.jsx';
import { SignedLetter } from './SignedLetter.jsx';
import { UnderText } from '../tools/shared/article-end/UnderText.jsx';

const under = (End) => ({ slug, isHere }) => <UnderText End={End} slug={slug} isHere={isHere} />;

export default {
  part: ['articles/end'],
  tab: 'Quiet words',
  names: {
    now: 'As it is on the site',
    line: 'The last line of the text',
    margin: 'The blessing in the margin',
    letter: 'Signed like a letter',
    middle: 'One line in the middle',
  },
  notes: {
    now: 'The blessing with the name under it, Save and Share across from them. As one gets there a ring of light goes out from the last word and is gone. To compare the others with.',
    line: 'The article doesn’t stop to be signed: its last line is the blessing, as large as the text and only in another colour, with the name at the right edge, as a verse is closed. Save and Share are under it at the left.',
    margin: 'The blessing stands in the margin, just where the names of the article’s parts stand, and the name beside it where the text begins. Save and Share are at the end of the same line. In a narrow window the blessing is over the name.',
    letter: 'After some room, low at the right: the blessing small, the name larger under it, as one signs a letter. Save and Share are across from it at the left, on the name’s line.',
    middle: 'The blessing, a short stroke of the brush and the name, all in one line in the middle, as on the last page of a book. Save and Share are close under it. Watch the stroke being drawn from the one to the other.',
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
    line: under(LastLine),
    margin: under(InMargin),
    letter: under(SignedLetter),
    middle: under(OneLine),
  },
};
