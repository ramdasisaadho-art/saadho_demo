import { ArticleHead } from '#components/articles/ArticleHead.jsx';
import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleParts } from '#components/articles/ArticleParts.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { HowFar } from '#components/articles/HowFar.jsx';
import '#components/articles/article-page.css';
import '#components/articles/article-text.css';
import '#components/articles/look/head-left.css';
import '#components/articles/look/head-folio.css';
import '#components/articles/look/between.css';
import '#components/articles/look/letters-serif.css';
import '#components/articles/look/margin.css';
import '#components/articles/look/headings-margin.css';
import '#components/articles/look/start-letter.css';
import '#components/articles/look/lists.css';
import '#components/articles/look/quoted-terms.css';
import { ENDS } from '#components/articles/look/ends.js';
import { attributesOf } from '#components/articles/look/parts.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
// (its text is markup, and brings no component)
import '#components/quotation.css';

/** Its islands come to life here too, at once: Astro's element for them is on every page of the playground, but not what waits until one is near. */
const alive = (html) => html.replaceAll('client="visible"', 'client="only"');

/** The page as it is on the site, out of its own components, in the order of components/articles/ArticlePage.astro. Its text is the finished page's own. */
export default function Now({ lang, parts, site: { base, article, next, words, tools, signed, look, textHtml } }) {
  const End = ENDS[look.end];
  return (
    <div {...attributesOf(look)}>
      <article className="article-page container">
        <HowFar />
        <div className="article-page__opening" data-share-in>
          <div className="article-page__top">
            <a className="article-page__back t-meta" href={base} data-yields><ArrowIcon /> {words.article.back}</a>
            <ArticleTools {...tools} />
          </div>
          <ArticleHead article={article} words={words} base={base} />
        </div>
        {parts && <ArticleParts parts={parts} name={words.article.parts[lang]} lang={lang} />}
        <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: alive(textHtml) }} />
        <End {...tools} signed={signed} lang={lang} />
        <ArticleNext articles={next} words={{ article: words.article, card: words.card }} base={base} />
      </article>
    </div>
  );
}
