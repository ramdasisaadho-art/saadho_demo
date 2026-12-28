import { useEffect } from 'react';
import Study from '../Study.jsx';
import { join } from '../study.js';
import { DESIGNS } from './ArticlePart.jsx';
import { OWN } from './article.js';
import { StartPart } from './start/StartPart.jsx';

/** An article's study's controls: every other study's, and in their panel the parts of the text, each of which stands on the page more than once. */
export default function StudyArticle(props) {
  useEffect(() => join({ kind: 'article', design: OWN, designs: DESIGNS, part: document.querySelector('.page-part'), isBuilt: true }), []);
  return (
    <>
      <StartPart />
      <Study {...props} />
    </>
  );
}
