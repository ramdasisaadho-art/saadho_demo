import { useState } from 'react';
import { cx } from '#lib/cx.js';
import { cutBy } from '#lib/coverSizes.js';
import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { headingId, SectionIntro } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import { studyPainting } from '../paintings.js';
import './articles-prints.css';

const HILLS = studyPainting('misty-mountains');
/** A photo is three by two */
const SHAPE = 3 / 2;

/**
 * The articles as prints: every photo in one earth-red ink on the page's paper, two beside each other, the newest large with its words
 * at its side. Under the pointer the photo's own colours come up. What it is given: ArticlesList.jsx, and with each article that has a
 * picture its `print`, { src, srcSet } (printNamed, lib/images.js).
 */
export function ArticlesPrints({ id, title, intro, articles, words }) {
  const last = articles.length - 1;
  return (
    <Section id={id} column={false} className="prints">
      <header className="prints__head">
        <h1 className="prints__title t-display" id={headingId(id)}>{title}</h1>
        {intro && <SectionIntro intro={intro} className="prints__intro" />}
      </header>
      <img className="prints__hills" src={HILLS.src} alt="" width={HILLS.width} height={HILLS.height} decoding="async" />
      <ul className="prints__all">
        {articles.map((article, i) => (
          // The last lies as the first does where it would stand alone in its row
          <Print key={article.slug} article={article} words={words} isFirst={i === 0} isWide={i === 0 || (i === last && i % 2 === 1)} />
        ))}
      </ul>
    </Section>
  );
}

function Print({ article, words, isFirst, isWide }) {
  const { href, title, lang, picture, print } = article;
  // Its colours are fetched as the pointer first comes to it, and shown once they are there
  const [isAsked, setAsked] = useState(false);
  const [isColoured, setColoured] = useState(false);
  const cut = picture && cutBy(picture, SHAPE);
  const sizes = `(min-width: 1280px) calc(${cut} * ${isWide ? 640 : 584}px), (min-width: 700px) calc(${cut} * (${isWide ? 55 : 50}vw - 60px)), calc(${cut} * (100vw - 48px))`;
  return (
    <li
      ref={arrives}
      className={cx('prints__one', isWide && 'prints__one--wide')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setAsked(true)}
      onFocus={() => setAsked(true)}
    >
      <div className="prints__card" data-rises>
        <div className="prints__frame">
          {picture && (
            <div className="prints__photo" data-lights>
              <Photo photo={{ ...picture, ...print }} sizes={sizes} eager={isFirst} fetchPriority={isFirst ? 'high' : undefined} />
              {isAsked && (
                <img
                  className="prints__colours photo"
                  sizes={picture.srcSet && sizes}
                  srcSet={picture.srcSet}
                  src={picture.src}
                  alt=""
                  style={{ objectPosition: picture.position }}
                  decoding="async"
                  data-there={isColoured || undefined}
                  onLoad={() => setColoured(true)}
                />
              )}
            </div>
          )}
        </div>
        <div className="prints__words" data-lights="1">
          <h2 className={cx('prints__name', isFirst ? 't-title-s' : 't-heading')} lang={lang}>
            {href ? <a className="prints__link" href={href}>{title}</a> : title}
          </h2>
          <p className={cx('prints__opening section-item__words t-body', lang === 'hi' && 't-hindi')} lang={lang}>{article.opening}</p>
          <p className="prints__about t-meta">
            <time dateTime={article.published}>{article.day}</time>
            {` · ${article.minutes} ${words.minutes}`}
            {article.from && ` · ${article.from}`}
          </p>
        </div>
      </div>
    </li>
  );
}
