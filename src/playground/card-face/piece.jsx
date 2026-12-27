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
    light: 'Words in the film’s own light',
    named: 'Only its subjects',
    wakes: 'Small sign on the film',
    plain: '“Open the talk” and “Details”',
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
