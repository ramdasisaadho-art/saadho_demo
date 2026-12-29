import { Quotation } from '#components/Quotation.jsx';
import { BetweenDry } from '#components/articles/look/BetweenDry.jsx';
import { BoldBrushed } from '#components/articles/look/BoldBrushed.jsx';
import { ENDS } from '#components/articles/look/ends.js';
import { PARTS, PLAIN as SITE_PLAIN, SHEETED as SITE_SHEETS, designsOf } from '#components/articles/look/parts.js';
import { QuoteMarkEdge } from '#components/articles/look/QuoteMarkEdge.jsx';
import { QUOTES } from '#components/articles/look/QuoteStroke.jsx';
import { asksOf, setsAt } from '../looks/readySets.js';
import { StartLetter } from './start/StartLetter.jsx';

const asIs = ({ children }) => children;
const nothing = () => null;

/** What draws each of the site's own designs, where a sheet doesn't. What one is given: ArticlePart.jsx */
const DRAWN = {
  start: { plain: { Start: nothing }, letter: { Start: StartLetter } },
  quote: { sign: { Quote: Quotation }, 'mark-edge': { Quote: QuoteMarkEdge }, ...Object.fromEntries(Object.entries(QUOTES).map(([name, Quote]) => [name, { Quote }])) },
  bold: { heavier: { Bold: asIs }, 'brush-stroke': { Bold: BoldBrushed } },
  underline: { none: { Underline: asIs } },
  end: Object.fromEntries(Object.entries(ENDS).map(([name, End]) => [name, { End }])),
  between: { room: { Between: nothing }, dry: { Between: BetweenDry } },
};

// In the page's own design the text sets the look of these smaller parts.
const inlineParts = { terms: 'plain', bullets: 'plain', numbers: 'plain' };
export const PLAIN = { ...SITE_PLAIN, ...inlineParts };
export const SHEETED = [...SITE_SHEETS, ...Object.keys(inlineParts)];

/** The parts of an article that can be exchanged, including those only in the study. */
export const article = {
  name: 'Article',
  parts: {
    ...Object.fromEntries(PARTS.map((part) => [part, Object.fromEntries(designsOf(part).map((name) => [name, DRAWN[part]?.[name] ?? {}]))])),
    ...Object.fromEntries(Object.entries(inlineParts).map(([part, name]) => [part, { [name]: {} }])),
  },
};

/** Each part's own design, by name: what content/site/articles.yaml says, which the page tells in its head (looksFirst). */
export const OWN = { ...PLAIN, ...globalThis.saadhoArticle };

/** (The owner's own aren't known here, but by the script before this one: LOOKS_AT) */
const KIND = '/articles/';
const SETS = Object.fromEntries(setsAt(`${KIND}any`).map((set) => [set.name, asksOf(set)]));

/**
 * For the head of the page: what the address asks for is there before anything is drawn, so that the photo that comes over finds its place.
 * look: the articles' own (components/articles/look/articleLook.js), which is on <html> already
 */
export const looksFirst = (look) => `{
  window.saadhoArticle = ${JSON.stringify(look)};
  const asked = new URLSearchParams(location.search);
  const named = asked.get('set');
  const yours = window.saadhoLooks?.['${KIND}'] ?? [];
  const mine = yours.find((look) => look.name === named) ?? yours.find((look) => look.was?.includes(named));
  const set = ${JSON.stringify(SETS)}[named] ?? (mine && Object.fromEntries(new URLSearchParams(mine.asks)));
  for (const [part, plain] of ${JSON.stringify(SHEETED.map((part) => [part, PLAIN[part]]))}) {
    const name = asked.get(part) ?? set?.[part];
    if (name === plain) document.documentElement.removeAttribute('data-article-' + part);
    else if (name) document.documentElement.setAttribute('data-article-' + part, name);
  }
}`;
