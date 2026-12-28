import { Suspense, use, useEffect } from 'react';
import { MarkSetContext } from '#components/icons/markSets.js';
// (in this order: the text says how much room a quotation has)
import '#components/quotation.css';
import '#components/articles/article-text.css';
import { cx } from '#lib/cx.js';
import { endOf } from './endOf.js';
import './under-text.css';

/** An article's end under its last lines, as wide and in the colours it has on its page. isHere: false: one has not come to it yet */
export const UnderText = ({ slug, ...how }) => (
  <Suspense>
    <Page key={slug} slug={slug} {...how} />
  </Suspense>
);

function Page({ End, slug, isHere }) {
  const { lang, lastHtml, signed, tools, theme, marks } = use(endOf(slug));
  // After the playground's own, which takes the last one's away; unless the address asks for another
  useEffect(() => {
    if (theme) document.documentElement.dataset.theme ??= theme;
  }, [theme]);
  return (
    <MarkSetContext.Provider value={marks}>
      <div className="under-text container">
        <div className={cx('article-text t-body', lang === 'hi' && 't-hindi')} lang={lang} dangerouslySetInnerHTML={{ __html: lastHtml }} />
        <End {...tools} signed={signed} lang={lang} isHere={isHere} />
      </div>
    </MarkSetContext.Provider>
  );
}
