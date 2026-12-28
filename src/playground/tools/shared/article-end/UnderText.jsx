import { Suspense, use, useEffect } from 'react';
import { MarkSetContext } from '#components/icons/markSets.js';
// (in this order: the text says how much room a quotation has)
import '#components/quotation.css';
import '#components/articles/article-page.css';
import '#components/articles/article-text.css';
import '#components/articles/look/between.css';
import '#components/articles/look/letters-serif.css';
import '#components/articles/look/margin.css';
import '#components/articles/look/headings-margin.css';
import { attributesOf } from '#components/articles/look/parts.js';
import { cx } from '#lib/cx.js';
import { endOf } from './endOf.js';
import './under-text.css';

/**
 * An article's end under its last lines, in the look the articles have now (content/site/articles.yaml) and as wide as on its page.
 * End: a component, given { article, words, signed, lang, isHere } (components/articles/ArticleEnd.jsx), and as design the name of the page's own;  isHere: false: one has not come to it yet
 */
export const UnderText = ({ slug, ...how }) => (
  <Suspense>
    <Page key={slug} slug={slug} {...how} />
  </Suspense>
);

function Page({ End, slug, isHere }) {
  const { lang, lastHtml, signed, tools, theme, marks, look } = use(endOf(slug));
  // After the playground's own, which takes the last one's away; unless the address asks for another
  useEffect(() => {
    if (theme) document.documentElement.dataset.theme ??= theme;
  }, [theme]);
  return (
    <MarkSetContext.Provider value={marks}>
      <div {...attributesOf(look)}>
        <div className="under-text article-page container">
          <div className={cx('article-text t-body', lang === 'hi' && 't-hindi')} lang={lang} dangerouslySetInnerHTML={{ __html: lastHtml }} />
          <End {...tools} signed={signed} lang={lang} design={look.end} isHere={isHere} />
        </div>
      </div>
    </MarkSetContext.Provider>
  );
}
