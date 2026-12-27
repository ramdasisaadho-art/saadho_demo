import { CardBegins } from './CardBegins.jsx';
import { CardBeneath } from './CardBeneath.jsx';
import { CardLight } from './CardLight.jsx';
import { CardNamed } from './CardNamed.jsx';
import { CardWakes } from './CardWakes.jsx';
import { FaceList } from './FaceList.jsx';

const among = (Card) => (props) => <FaceList Card={Card} {...props} />;

export default {
  title: 'The closed card',
  about: 'Five ways a talk’s card stands in the list before it is opened, and what makes one curious.',
  group: 'A talk’s card',
  tile: { ends: '.face-list > :nth-child(1)' },
  on: ['paper'],
  states: { closed: {}, near: { as: 'hover' }, open: { isOpen: true }, playing: { plays: true }, 'half watched': { half: true } },
  ways: [['closed', 'open'], ['open', 'closed']],
  wide: 'page',
  versions: {
    begins: among(CardBegins),
    beneath: among(CardBeneath),
    light: among(CardLight),
    named: among(CardNamed),
    wakes: among(CardWakes),
  },
};
