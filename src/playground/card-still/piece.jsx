import { Among } from './Among.jsx';
import { CardDrawer } from './CardDrawer.jsx';
import { CardLeaf } from './CardLeaf.jsx';
import { CardLine } from './CardLine.jsx';
import { CardParting } from './CardParting.jsx';
import { CardWall } from './CardWall.jsx';

const drawn = (Card) => ({ open, go }) => <Among Card={Card} open={open} go={go} />;

export default {
  title: 'Card: the film holds still',
  about: 'A talk’s card on a desktop, five ways. The film holds still, and everything else finds its place round it.',
  group: 'Cards',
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
