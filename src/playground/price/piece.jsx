import { ProcessFigure } from '#sections/Process/ProcessFigure.jsx';
import { PriceBeneath } from '#studies/process/PriceBeneath.jsx';
import { PriceJoined } from '#studies/process/PriceJoined.jsx';
import { PriceSpoken } from '#studies/process/PriceSpoken.jsx';

const drawn = (Figure) => ({ figure }) => <Figure figure={figure} />;

export default {
  title: 'Price of a program',
  about: 'A step’s figure: what it is, the amount, and whom it is for. The first is the site’s own.',
  group: 'A program’s page',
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
