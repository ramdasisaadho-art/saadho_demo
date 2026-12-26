import { CardDrawer } from '#studies/talks/still/CardDrawer.jsx';
import { Among } from './Among.jsx';
import { CardLeaf } from './CardLeaf.jsx';
import { CardLine } from './CardLine.jsx';
import { CardParting } from './CardParting.jsx';
import { CardWall } from './CardWall.jsx';

const drawn = (Card) => ({ open, go }) => <Among Card={Card} open={open} go={go} />;

export default {
  title: 'Cards whose film holds still',
  about: 'Five ways a talk’s card opens while its film stays where it is.',
  group: 'A talk’s card',
  uses: { drawer: '/study/talks?card=drawer' },
  tile: { ends: '.among__list > :first-child' },
  on: ['paper', 'sand'],
  states: { closed: {}, near: { as: 'hover' }, open: { open: 'one' }, 'all open': { open: 'all' } },
  ways: [['closed', 'open'], ['open', 'closed']],
  wide: 'page',
  versions: {
    leaf: drawn(CardLeaf),
    drawer: drawn(CardDrawer),
    parting: drawn(CardParting),
    line: drawn(CardLine),
    wall: drawn(CardWall),
  },
};
