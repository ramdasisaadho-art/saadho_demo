import { CardBand } from '#sections/Articles/card/CardBand.jsx';
import { OpeningCards } from '../tools/shared/OpeningCards.jsx';
import { ShortFor } from './ShortFor.jsx';
import { DRAFTS } from './shortWords.js';

/** The page's card, with one kind of short text for all three. Short: one that isn't the site's */
const on = (kind, Short) => {
  const Card = ({ article, ...given }) => <CardBand {...given} article={{ ...article, short: DRAFTS[article.slug][kind] }} Short={Short} />;
  return ({ isOpen, isLarge, go }) => <OpeningCards Card={Card} isOpen={isOpen} isLarge={isLarge} go={go} />;
};

export default {
  part: ['articles/card'],
  tab: 'In short',
  names: {
    question: 'A question, and how the answer begins',
    quote: 'One sentence of Gurudev’s',
    things: 'Three things on a thread',
    for: 'Whom it is for, and when',
  },
  notes: {
    question: 'The card asks what the article answers. The answer begins under it, in Gurudev’s own words, and fades into “Read the article”. The words are drafts.',
    quote: 'Only one sentence, large, between quotation marks and the brush’s line. It says the least and is the quietest. The words are drafts.',
    things: 'What one will understand afterwards: the first thing is said larger, two follow it. Watch the thread being drawn down from bead to bead. The words are drafts.',
    for: 'A sheet of sand rises from the foot. It says whom the article is for; the clock says when to read it, the ribbon what one keeps of it. The words are drafts.',
  },
  uses: { question: '/articles', quote: '/articles', things: '/articles' },
  plays: ['closed', 'open'],
  on: ['paper'],
  wide: true,
  tile: { state: 'all open', width: 1130 },
  states: {
    closed: {},
    open: { isOpen: true },
    'all open': { isOpen: 'all' },
    'the first article': { isLarge: true },
    'the first article, open': { isLarge: true, isOpen: true },
  },
  ways: [['closed', 'open'], ['open', 'closed'], ['the first article', 'the first article, open'], ['the first article, open', 'the first article']],
  versions: {
    question: on('question'),
    quote: on('quote'),
    things: on('things'),
    for: on('for', ShortFor),
  },
};
