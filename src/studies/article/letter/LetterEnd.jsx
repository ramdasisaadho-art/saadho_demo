import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { LetterClose } from './LetterClose.jsx';
import './end-letter.css';

/** How an article ends, as a letter: its last words, and under them Save and Share. What it is given is what the page's own end is (articles/ArticleEnd.jsx). */
export const LetterEnd = ({ article, words, signed, lang }) => (
  <div className="letter-end t-body" data-part="end" data-share-in>
    <LetterClose {...signed} lang={lang} />
    <div className="letter-end__tools"><ArticleTools article={article} words={words} /></div>
  </div>
);
