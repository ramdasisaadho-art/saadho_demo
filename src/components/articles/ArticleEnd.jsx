import { useRef } from 'react';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { useInView } from '#lib/hooks.js';
import { island } from '#lib/island.jsx';
import { AboutGurudev } from './AboutGurudev.jsx';
import { ArticleTools } from './ArticleTools.jsx';
import './article-end.css';

/** Where an article ends: a bead between two strokes of the brush, drawn out from it as one comes there, and under them
    who Gurudev is, and Save and Share.
    article, words: as ArticleTools.jsx;  who, lang: as AboutGurudev.jsx */
export function ArticleEnd({ article, words, who, lang }) {
  const mark = useRef(null);
  const isDrawn = useInView(mark, 1);
  return (
    <div className="article-end" data-share-in>
      <div ref={mark} aria-hidden="true">
        <StrokesAround as="div" className="article-end__mark" drawn={isDrawn}>
          <Ornament name="bead" />
        </StrokesAround>
      </div>
      <AboutGurudev who={who} lang={lang} />
      <ArticleTools article={article} words={words} />
    </div>
  );
}

export default island(ArticleEnd);
