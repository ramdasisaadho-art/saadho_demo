import { useRef } from 'react';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { useInView } from '#lib/hooks.js';
import { island } from '#lib/island.jsx';
import { ArticleTools } from './ArticleTools.jsx';
import './article-end.css';

/** Where an article ends: a bead between two strokes of the brush, drawn out from it as one comes there, and under them Save and Share.
    Given: ArticleTools.jsx */
export function ArticleEnd({ article, words }) {
  const mark = useRef(null);
  const isDrawn = useInView(mark, 1);
  return (
    <div className="article-end" data-share-in>
      <div ref={mark} aria-hidden="true">
        <StrokesAround as="div" className="article-end__mark" drawn={isDrawn}>
          <Ornament name="bead" />
        </StrokesAround>
      </div>
      <ArticleTools article={article} words={words} />
    </div>
  );
}

export default island(ArticleEnd);
