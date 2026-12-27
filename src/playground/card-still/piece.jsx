import { CardDrawer } from '#studies/talks/still/CardDrawer.jsx';
import { Among } from './Among.jsx';
import { CardLeaf } from './CardLeaf.jsx';
import { CardLine } from './CardLine.jsx';
import { CardParting } from './CardParting.jsx';
import { CardWall } from './CardWall.jsx';

const drawn = (Card) => ({ open, go }) => <Among Card={Card} open={open} go={go} />;

export default {
  part: ['talks/card'],
  tab: 'Opens, film stays',
  names: {
    drawer: 'Paper slides out from the film',
    leaf: 'Words turn over under it',
    parting: 'Title and buttons part',
    line: 'Questions in a row beneath',
    wall: 'Paper under the whole row',
  },
  shows: {
    drawer: '.among__list > :nth-child(2)',
    leaf: '.among__list > :nth-child(2)',
    parting: '.among__list > :nth-child(2)',
    line: '.among__list > :nth-child(2)',
    wall: '.among__list > :nth-child(-n + 3)',
  },
  tile: { state: 'open' },
  uses: { drawer: '/study/talks?card=drawer' },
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
