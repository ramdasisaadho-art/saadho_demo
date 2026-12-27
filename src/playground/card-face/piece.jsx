import { CardDetails } from '#sections/Talks/card/CardDetails.jsx';
import { CardPlain } from '#studies/talks/CardPlain.jsx';
import { CardBeneath } from './CardBeneath.jsx';
import { CardLight } from './CardLight.jsx';
import { CardNamed } from './CardNamed.jsx';
import { CardWakes } from './CardWakes.jsx';
import { FaceList } from './FaceList.jsx';

const among = (Card) => (props) => <FaceList Card={Card} {...props} />;

export default {
  part: ['talks/card'],
  tab: 'Closed',
  names: {
    begins: 'First lines, then “Read on”',
    beneath: 'Question peeks out above',
    light: 'Words in the video’s own light',
    named: 'Only its subjects',
    wakes: 'Small sign on the video',
    plain: '“Open the talk” and “Details”',
  },
  notes: {
    begins: 'The first question stands under the title, and “Read on” ends it. You see what the talk answers before you open anything.',
    beneath: 'The question lies on a page under the picture, and only its first line looks out above. Press the sign at its right: the picture is drawn aside, and the words stay where they are.',
    light: 'The picture has no lower edge: it melts into a paper of its own colours, and the words stand in that. Look whether each card feels like one thing, or the list becomes too colourful.',
    named: 'The least to read: only the subjects, in clay, and they open the card. Look whether you know that they can be pressed.',
    wakes: 'Nothing but the title and the date. A second round sign on the picture opens the rest: go near the picture and the question comes out of it.',
    plain: 'No question, but two things to press on every card. The clearest about what to do, and the least about what is said.',
  },
  shows: '.face-list > :nth-child(1)',
  uses: { begins: '/talks', plain: '/study/talks?card=plain' },
  on: ['paper'],
  states: { closed: {}, near: { as: 'hover' }, open: { isOpen: true }, playing: { plays: true }, 'half watched': { half: true } },
  ways: [['closed', 'open'], ['open', 'closed']],
  wide: 'page',
  versions: {
    begins: among(CardDetails),
    beneath: among(CardBeneath),
    light: among(CardLight),
    named: among(CardNamed),
    wakes: among(CardWakes),
    plain: among(CardPlain),
  },
};
