import { useEffect, useState } from 'react';
import { DesignGuard } from '../../DesignGuard.jsx';
import { useDesign } from '../ArticlePart.jsx';

/** Takes the built page's large letter out of the paragraph, whose words are then in one piece. */
function takeBuilt(paragraph) {
  const letter = paragraph?.querySelector(':scope > .start-letter');
  const plain = paragraph?.querySelector('.article-start__plain');
  letter?.remove();
  plain?.replaceWith(...plain.childNodes);
  paragraph?.normalize();
  return letter;
}

/**
 * How an article's first paragraph begins (?start=…): the first of its text, under the opening quotation if it has one. The paragraph is
 * the built page's own. A design is a component that draws nothing itself: it is given
 *   paragraph  its element, whose words it may take hold of (opening.js) and beside which it may put a drawing (Drawn.jsx)
 *   lang       'en' or 'hi': each design has a way for either
 *   built      the large letter the page was built with, taken out for as long as a design doesn't want it
 */
export function StartPart() {
  const [paragraph] = useState(() => document.querySelector('.article-text > p'));
  const [built] = useState(() => takeBuilt(paragraph));
  const [design, { Start }] = useDesign('start');
  useEffect(() => paragraph?.setAttribute('data-part', 'start'), [paragraph]);
  return paragraph && (
    <DesignGuard key={design} name={design}>
      <Start paragraph={paragraph} lang={paragraph.closest('[lang]').lang} built={built} />
    </DesignGuard>
  );
}
