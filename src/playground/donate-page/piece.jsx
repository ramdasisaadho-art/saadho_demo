import { PAGES } from './given/pages.jsx';

/* How a page is added: README.md. Its folder in pages/ makes it a version; here it has its name and its note */
export default {
  part: ['donate/page'],
  tab: 'The whole page',
  names: {
    plain: 'Everything, bare',
  },
  notes: {
    plain: 'Only to see that the ground holds: every word of the page, in order, then a plain form that gives. Nothing is designed. Press any “Donate” or “Offer Dāna” button to open the form with its cause; in the form, try the monthly tab, an amount of your own, and a country of India for the receipt. Nothing is paid or sent.',
  },
  on: ['paper'],
  wide: 'page',
  screen: true,
  tile: { width: 1130, height: 800 },
  states: {
    whole: {},
    'no-winter': { winter: false },
  },
  versions: PAGES,
};
