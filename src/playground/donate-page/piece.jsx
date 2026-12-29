import { PAGES } from './given/pages.jsx';

/* How a page is added: README.md. Its folder in pages/ makes it a version; here it has its name and its note */
export default {
  part: ['donate/page'],
  tab: 'The whole page',
  names: {
    both: 'Two who smile',
    cards: 'Cards you swipe',
    open: 'Photographs that open',
    line: 'One calm line',
    places: 'The photographs make room',
    gold: 'The gold falls',
    fold: 'The folded letter',
    sankalp: 'One sentence',
    doors: 'Four doors',
    dawn: 'First light',
    walk: 'Walking along',
    plain: 'Everything, bare',
  },
  notes: {
    both: 'A young woman lays a shawl round an old woman, and both smile. Further down you see the same photograph again, close to the one who gives, beside the four gifts of giving. You give with one large figure, as when you pay by phone. Look at it on a phone first.',
    cards: 'Four large cards, one for each thing you can give to. On a phone you move them with a finger; on a laptop all four stand side by side. The card you choose becomes the form. Watch it grow, and swipe the wide photograph under “Dāna transforms the one who gives”.',
    open: 'Large photographs with only their names. Press one and it opens to its words, and from there you give, on one page without steps. Press the slip of paper on Gurudev’s photograph too, and watch it rise.',
    line: 'The page opens with one large photograph from edge to edge, as the program pages do. On its foot lies one calm line: what for, how much, and Donate. The whole offering happens in that line, and at the end the photograph becomes a smile. Watch the line when you press Donate, and the photograph at the thanks.',
    places: 'Four photographs stand together, large and small, one for each way of giving. Choose one and they change places, so that it becomes the large one. Press Donate and they move aside, to make room for your offering. Watch how they change places, and where they go when the offering opens.',
    gold: 'A hand opens, and golden dust falls as you scroll. Where it lands, the four gifts of giving come to light. It falls only there; further down the page lives by large photographs. Watch the gold as you scroll, and the gifts where it lands.',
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
