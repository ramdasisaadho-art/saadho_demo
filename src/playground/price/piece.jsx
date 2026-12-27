import { ProcessFigure } from '#sections/Process/ProcessFigure.jsx';
import { PriceBeneath } from '#studies/process/PriceBeneath.jsx';
import { PriceJoined } from '#studies/process/PriceJoined.jsx';
import { PriceSpoken } from '#studies/process/PriceSpoken.jsx';

const drawn = (Figure) => ({ figure }) => <Figure figure={figure} />;

export default {
  part: ['program/price'],
  tab: 'How it is written',
  names: {
    named: 'A line, “Contribution”, the amount',
    joined: 'All on one line',
    beneath: '“per sadhak” under it',
    spoken: 'One line, all in clay',
  },
  notes: {
    named: 'A short line and the word “Contribution” stand over the amount: it says what the money is before it says how much.',
    joined: 'Everything on one line, with the amount in ink. The plainest, and it takes the least room.',
    beneath: '“per sadhak” goes under the amount, so the amount stands alone and is seen first.',
    spoken: 'One line all in clay and all in the same letters, like a sentence that is spoken.',
  },
  uses: {
    named: '/programs/mahashivratri',
    joined: '/study/programs/mahashivratri?price=joined',
    beneath: '/study/programs/mahashivratri?price=beneath',
    spoken: '/study/programs/mahashivratri?price=spoken',
  },
  on: ['paper', 'sand'],
  states: {
    whole: { figure: { label: 'Contribution', amount: '₹13,000', unit: 'per sadhak' } },
    'the amount alone': { figure: { amount: '₹13,000' } },
  },
  versions: { named: drawn(ProcessFigure), joined: drawn(PriceJoined), beneath: drawn(PriceBeneath), spoken: drawn(PriceSpoken) },
};
