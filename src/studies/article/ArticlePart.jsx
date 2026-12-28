import { useEffect, useRef, useState } from 'react';
import { useArrival } from '#lib/hooks.js';
import { chosen, useChoices } from '../study.js';
import { DesignGuard } from '../DesignGuard.jsx';
import { STUDIES } from '../designs.js';
import { OWN, article } from './article.js';

/** A part's designs by name, the page's own first, each what draws it: { Quote }, { Bold }, { Underline }, { Start } or { Between }, or nothing where the sheets do (LOOKS). */
const designsOf = (part) => ({ ...article.parts[part], ...STUDIES.article[part] });

/** The names of every part's designs, as the panel lists them. */
export const DESIGNS = Object.fromEntries(Object.keys(article.parts).map((part) => [part, Object.keys(designsOf(part))]));

/** Which design of a part the address asks for: [its name, what draws it]. The first paragraph's: start/StartPart.jsx. */
export const useDesign = (part) => {
  const name = chosen(useChoices(), part, DESIGNS[part], OWN[part]);
  return [name, designsOf(part)[name]];
};

/**
 * A quotation in an article, in the design the address asks for (?quote=…). A design is a component, given
 *   name       whose words they are, or nothing where they are Gurudev's own
 *   children   the words, as the page was built with them, without quotation marks of their own
 *   className  for its outermost element: its place in the text (articles/article-text.css)
 */
export function QuotePart({ name, children }) {
  const [design, { Quote }] = useDesign('quote');
  return (
    <DesignGuard key={design} name={design}>
      <Quote name={name} className="article-text__quote">{children}</Quote>
    </DesignGuard>
  );
}

/**
 * What stands between two parts of the text (?between=…), over the name of the second. A design is given
 *   drawn    whether one has come to it: the brush paints it then
 *   nth      which one it is in the article, from 1
 *   isSmall  it is before a smaller part
 */
export function BetweenPart({ isSmall }) {
  const ref = useRef(null);
  const [nth, setNth] = useState(1);
  const { arrived, mark } = useArrival(ref, 0);
  const [design, { Between }] = useDesign('between');
  useEffect(() => {
    // Only those that are seen count: none is drawn after what is a pause already (between.css)
    const all = [...ref.current.closest('.article-text').querySelectorAll('.article-between')].filter((one) => one.closest(':not(.study-article__part, figure, blockquote, hr, h2) + :is(h2, h3)'));
    setNth(all.indexOf(ref.current.closest('.article-between')) + 1);
  }, []);
  return (
    <span ref={ref} className="article-between__mark" data-arrived={mark}>
      <DesignGuard key={design} name={design}>
        <Between drawn={arrived} nth={nth} isSmall={isSmall} />
      </DesignGuard>
    </span>
  );
}

/** Words in bold (?bold=…). A design is given the words, `children`, and stands inside the text's own <strong>, whose letters it may change. */
export function BoldPart({ children }) {
  const [design, { Bold }] = useDesign('bold');
  return (
    <DesignGuard key={design} name={design}>
      <Bold>{children}</Bold>
    </DesignGuard>
  );
}

/** Words the Markdown has as *slanted*, and a link's (?underline=…). A design is given the words, `children`, inside the text's own <em> or <a>, and `isLink`. */
export function UnderlinePart({ isLink, children }) {
  const [design, { Underline }] = useDesign('underline');
  return (
    <DesignGuard key={design} name={design}>
      <Underline isLink={isLink}>{children}</Underline>
    </DesignGuard>
  );
}
