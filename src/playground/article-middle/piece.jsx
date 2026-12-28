import { CardBand } from '#sections/Articles/card/CardBand.jsx';
import { MiddleBeads } from './MiddleBeads.jsx';
import { OpeningCards } from '../tools/shared/OpeningCards.jsx';
import { MiddleGrows } from './MiddleGrows.jsx';
import { MiddlePaper } from './MiddlePaper.jsx';
import { MiddleWide } from './MiddleWide.jsx';
import { POINTS } from './points.js';

/** The band is the page's, and says what the page's does; the others have their points. */
const withPoints = (Card) => ({ article, ...given }) => <Card {...given} article={{ ...article, points: POINTS[article.slug] }} />;
const on = (Card, how) => ({ isOpen, go }) => <OpeningCards Card={Card} isOpen={isOpen} go={go} {...how} />;

export default {
  part: ['articles/card'],
  tab: 'In the middle, opens',
  names: {
    beads: 'Beads rise to the points',
    band: 'Photo draws up to a band',
    paper: 'A sheet rises over the card',
    grows: 'Card grows downward',
    wide: 'Opens to its side',
  },
  notes: {
    beads: 'The beads at the foot are as many as the points. Press them and each rises to stand before its own; the title and summary give way. The card keeps its size.',
    band: 'The card keeps its size. The photo draws up to a low band, the title goes up with it, and what the article says in short comes where the summary was. Press “In short”.',
    paper: 'A sheet of sand waits at the foot of each card. Press it, and it rises over the photo and the words: the points have the whole card, with the way to the article under them.',
    grows: 'Press the round sign on the lower edge: it draws the card down, and the points come out under the summary. The neighbours stay as they are; what is below moves down.',
    wide: 'A second page comes out from behind the card, over its neighbour; the last card in a row opens to the left. Nothing on the card itself moves. On a phone the page comes out below.',
  },
  uses: { band: '/articles' },
  plays: ['closed', 'open'],
  on: ['paper'],
  wide: true,
  tile: { width: 1130 },
  states: {
    closed: {},
    near: { as: 'hover' },
    open: { isOpen: true },
  },
  ways: [['closed', 'open'], ['open', 'closed']],
  versions: {
    beads: on(withPoints(MiddleBeads)),
    band: on(CardBand),
    paper: on(withPoints(MiddlePaper)),
    grows: on(withPoints(MiddleGrows)),
    wide: on(withPoints(MiddleWide), { oneAtATime: true }),
  },
};
