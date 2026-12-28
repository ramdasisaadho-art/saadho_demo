import { Quotation } from '#components/Quotation.jsx';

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
  },
};

/** Each part's own design, by name. */
export const OWN = Object.fromEntries(Object.entries(article.parts).map(([part, designs]) => [part, Object.keys(designs)[0]]));
