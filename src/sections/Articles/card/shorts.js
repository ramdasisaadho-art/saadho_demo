import { ShortQuestion } from './ShortQuestion.jsx';
import { ShortQuote } from './ShortQuote.jsx';
import { ShortThread } from './ShortThread.jsx';

/*
  What one may read in an article's card once it is open. The article says it, `short` in its file (lib/articles/article.js), and by the
  first word of it one knows which kind it is. One more kind: its component, a line here, and its shape in that file.
  Each is given { className, article, opening, words } (CardBand.jsx) and finds its own words in article.short.
*/
const SHORTS = {
  // { question, begins }: what the article answers, and how the answer begins
  question: ShortQuestion,
  // { quote }: one sentence of Gurudev's
  quote: ShortQuote,
  // { things }: three that one will understand
  things: ShortThread,
};

/** The component for what an article says in short, or undefined where it says nothing. */
export const shortOf = ({ short = {} }) => SHORTS[Object.keys(SHORTS).find((kind) => short[kind])];
