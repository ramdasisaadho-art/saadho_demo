import { useEffect, useLayoutEffect } from 'react';
import Study from '../Study.jsx';
import { chosen, join, useChoices } from '../study.js';
import { DESIGNS, useDesign } from './ArticlePart.jsx';
import { OWN, PLAIN, SHEETED } from './article.js';
import { StartPart } from './start/StartPart.jsx';
import { useQuotedTerms } from './paint/useQuotedTerms.js';

/** An article's study's controls: every other study's, and in their panel the parts of the page, some of which stand on it more than once. */
export default function StudyArticle(props) {
  const choices = useChoices();
  useQuotedTerms();
  useEffect(() => join({ kind: 'article', design: OWN, designs: DESIGNS, part: document.querySelector('.page-part'), isBuilt: true }), []);
  useLayoutEffect(() => {
    for (const part of SHEETED) {
      const name = chosen(choices, part, DESIGNS[part], OWN[part]);
      document.documentElement.toggleAttribute(`data-article-${part}`, name !== PLAIN[part]);
      if (name !== PLAIN[part]) document.documentElement.setAttribute(`data-article-${part}`, name);
    }
  }, [choices]);
  // As wide as the page, the photo is fetched for that
  const isWide = chosen(choices, 'head', DESIGNS.head, OWN.head) === 'land';
  useEffect(() => {
    const photo = document.querySelector('#photo > .photo');
    if (!isWide || !photo) return undefined;
    const own = photo.sizes;
    photo.sizes = 'max(100vw, 110svh)';
    return () => {
      photo.sizes = own;
    };
  }, [isWide]);
  const [, { Over }] = useDesign('head');
  return (
    <>
      <StartPart />
      {Over && <Over />}
      <Study {...props} />
    </>
  );
}
