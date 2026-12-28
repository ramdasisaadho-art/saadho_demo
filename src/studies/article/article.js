import { Quotation } from '#components/Quotation.jsx';
import { asksOf, setsAt } from '../looks/readySets.js';

/** The parts of an article's page that can be exchanged, each with what the page has. What a design of one is given: ArticlePart.jsx. */
export const article = {
  name: 'Article',
  parts: {
    // How the first paragraph begins: { Start }
    start: {
      // As every other paragraph
      plain: { Start: () => null },
    },
    // A sentence set apart from the text: { Quote }
    quote: {
      // A small drawn quotation mark, the words, and a short stroke of the brush under them
      sign: { Quote: Quotation },
    },
    // What is leant on in the running text: { Bold }
    bold: {
      // A heavier letter in a darker ink
      heavier: { Bold: ({ children }) => children },
    },
    // What stands in slanted letters in the Markdown, *so*, and links in the text: { Underline }
    underline: {
      // Nothing is underlined but a link, with a fine line: the words are in a darker ink
      none: { Underline: ({ children }) => children },
    },
    // How the page begins. All of it is in the sheet: LOOKS, below
    head: {
      // All on the page's axis: the subject, the title, the day, the photo; Save and Share at the top
      centred: {},
    },
    // How the page ends: its blessing, who gives it, Save and Share. In its sheet too
    end: {
      // On the text's two edges: the blessing and the name at one, Save and Share at the other
      edges: {},
    },
    // How the smallest names an article has stand to their words. In its sheet too
    headings: {
      // Each on a line of its own, in the serif
      line: {},
    },
    // What stands between two parts of the text: { Between }
    between: {
      // Nothing but room
      room: { Between: () => null },
    },
    // What the text is set in. In its sheet too
    letters: {
      // The site's sans, 20px on a laptop, in lines of some 75 letters
      sans: {},
    },
  },
};

/** Each part's own design, by name. */
export const OWN = Object.fromEntries(Object.entries(article.parts).map(([part, designs]) => [part, Object.keys(designs)[0]]));

/** The parts whose designs are told by the page's sheets: `data-article-head="left"` on <html>, or on whatever is round the page, asks for one. The page's own says nothing. (A quotation is drawn by its design; the sheets only have to know of one in the margin.) */
export const LOOKS = ['head', 'end', 'headings', 'between', 'letters', 'quote'];

/** (The owner's own aren't known here, but by the script before this one: LOOKS_AT) */
const KIND = '/articles/';
const SETS = Object.fromEntries(setsAt(`${KIND}any`).map((set) => [set.name, asksOf(set)]));

/** For the head of the page: what the address asks for is there before anything is drawn, so that the photo that comes over finds its place. */
export const LOOKS_FIRST = `{
  const asked = new URLSearchParams(location.search);
  const named = asked.get('set');
  const yours = window.saadhoLooks?.['${KIND}'] ?? [];
  const mine = yours.find((look) => look.name === named) ?? yours.find((look) => look.was?.includes(named));
  const set = ${JSON.stringify(SETS)}[named] ?? (mine && Object.fromEntries(new URLSearchParams(mine.asks)));
  for (const [part, own] of ${JSON.stringify(LOOKS.map((part) => [part, OWN[part]]))}) {
    const name = asked.get(part) ?? set?.[part];
    if (name && name !== own) document.documentElement.setAttribute('data-article-' + part, name);
  }
}`;
