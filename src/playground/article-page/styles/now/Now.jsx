import { ArticleEnd } from '#components/articles/ArticleEnd.jsx';
import { ArticleHead } from '#components/articles/ArticleHead.jsx';
import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleParts } from '#components/articles/ArticleParts.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { HowFar } from '#components/articles/HowFar.jsx';
import '#components/articles/article-page.css';
import '#components/articles/article-text.css';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
// (its text is markup, and brings no component)
import '#components/quotation.css';

/** The page as it is on the site, out of its own components, in the order of pages/articles/[slug].astro. Its text is the finished page's own. */
export default function Now({ lang, parts, site: { base, article, next, words, tools, signed, textHtml } }) {
  return (
    <article className="article-page container">
      <HowFar />
      <div className="article-page__top" data-share-in>
        <a className="article-page__back t-meta" href={base} data-yields><ArrowIcon /> {words.article.back}</a>
        <ArticleTools {...tools} />
      </div>
      <ArticleHead article={article} words={words} base={base} />
      {parts && <ArticleParts parts={parts} name={words.article.parts[lang]} lang={lang} />}
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: textHtml }} />
      <ArticleEnd {...tools} signed={signed} lang={lang} />
      <ArticleNext articles={next} words={{ article: words.article, card: words.card }} base={base} />
    </article>
  );
}
