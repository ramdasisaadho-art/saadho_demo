import { PAGES } from './given/pages.jsx';

/* How a page is added: README.md. Its folder in pages/ makes it a version; here it has its name and its note */
export default {
  part: ['donate/page'],
  tab: 'The whole page',
  names: {
    fold: 'The folded letter',
    sankalp: 'One sentence',
    doors: 'Four doors',
    dawn: 'First light',
    walk: 'Walking along',
    plain: 'Everything, bare',
  },
  notes: {
    fold: 'The form is a sheet of paper lying beside the photographs, folded in three like a letter: what it is for, how much, and your offering. When you have given, it folds itself and is sealed. Watch the letter open, and how it folds and is sealed at the end.',
    sankalp: 'Giving is one sentence you complete: “I offer ₹2,500 for Saadho Winter Seva.” What is underlined can be changed, and the page around it is as quiet as a letter. Watch how the sentence is written out at the thank-you.',
    doors: 'Four doors stand side by side, one for each thing you can give to. The one you touch opens wide, and when you give, its picture stays beside you until the thank-you. Watch a door open as another closes.',
    dawn: 'The page is one morning: it begins in the rose of first light, the photographs rise like suns, it grows brighter as you read, and giving opens as a quiet room full of light. Watch the colour of the page as you scroll, and the room opening.',
    walk: 'You go along with the volunteers, photograph by photograph, until a shawl is laid round an old woman’s shoulders; and giving opens out of the very photograph you are looking at. Watch the walk, and how the form grows out of the photograph.',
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
