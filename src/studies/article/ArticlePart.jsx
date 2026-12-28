import { chosen, useChoices } from '../study.js';
import { DesignGuard } from '../DesignGuard.jsx';
import { STUDIES } from '../designs.js';
import { OWN, article } from './article.js';

/** A part's designs by name, the page's own first, each what draws it: { Quote }, { Bold }, { Start }. */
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

/** Words in bold (?bold=…). A design is given the words, `children`, and stands inside the text's own <strong>, whose letters it may change. */
export function BoldPart({ children }) {
  const [design, { Bold }] = useDesign('bold');
  return (
    <DesignGuard key={design} name={design}>
      <Bold>{children}</Bold>
    </DesignGuard>
  );
}
