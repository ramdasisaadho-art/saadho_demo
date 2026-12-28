import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { island } from '#lib/island.jsx';
import { LetterClose } from './LetterClose.jsx';

/** How an article ends, as a letter: its last words, and under them Save and Share. What it is given is what the page's own end is (articles/ArticleEnd.jsx). */
const LetterEnd = ({ article, words, signed, lang }) => (
  <div className="letter-end t-body" data-part="end" data-share-in>
    <LetterClose {...signed} lang={lang} />
    <div className="letter-end__tools"><ArticleTools article={article} words={words} /></div>
  </div>
);

export default island(LetterEnd);
