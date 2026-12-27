import { CardDrawer } from '#studies/talks/still/CardDrawer.jsx';
import { Among } from './Among.jsx';
import { CardLeaf } from './CardLeaf.jsx';
import { CardLine } from './CardLine.jsx';
import { CardParting } from './CardParting.jsx';
import { CardWall } from './CardWall.jsx';

const drawn = (Card) => ({ open, go }) => <Among Card={Card} open={open} go={go} />;

export default {
  part: ['talks/card'],
  tab: 'Opens, video stays',
  names: {
    drawer: 'Paper slides out from the video',
    leaf: 'Words turn over under it',
    parting: 'Title and buttons part',
    line: 'Questions in a row beneath',
    wall: 'Paper under the whole row',
  },
  notes: {
    drawer: 'The words come out of the video’s side on a sheet of paper, one question at a time. Watch the row: its height stays the same.',
    leaf: 'The lines under the title turn over, from what the talk is about to what is asked in it. Nothing else on the page moves at all.',
    parting: 'The title goes up and the buttons go down, and a question comes to light between them. Look at how little moves for how much is told.',
    line: 'A brush line runs along under the video, and the questions appear beneath it as it passes, side by side. All of them are seen at once, and what is below moves down.',
    wall: 'The videos stay a calm wall with only their names; the words come on one paper under the whole row. Look whether you still see which video they belong to.',
  },
  shows: {
    drawer: '.among__list > :nth-child(2)',
    leaf: '.among__list > :nth-child(2)',
    parting: '.among__list > :nth-child(2)',
    line: '.among__list > :nth-child(2)',
    wall: '.among__list > :nth-child(-n + 4)',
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
