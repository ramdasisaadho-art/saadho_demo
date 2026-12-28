import english from '/content/articles/purpose-perception-perfection-shivas-role-in-natures-fury-and-chaturmas-sadhana.mdx?raw';
import hindi from '/content/articles/taming-the-monkey-mind-hindi.mdx?raw';
import { signatureIn } from '#lib/articles/typeset.js';
import { words } from '../tools/shared/words.js';
import '#components/articles/article-text.css';
import './under-text.css';

/** The last paragraphs of an article's file, and whose blessing it ends with. */
function endOf(file) {
  const parts = file.trim().split(/\n\s*\n/).map((part) => part.replace(/[*\\]/g, ''));
  return { lines: parts.slice(-3, -1), signed: signatureIn(parts.at(-1)) };
}

const ENDS = { en: endOf(english), hi: endOf(hindi) };
const TOOLS = { article: { slug: 'playground', title: 'An article', href: '#' }, words: { talk: words.talk, sharing: words.sharing } };

/** The last lines of a real article at the text's own width, and under them its end: children(given), given what the page's own end is. */
export function UnderText({ lang = 'en', children }) {
  const { lines, signed } = ENDS[lang];
  return (
    <div className="under-text">
      <div className={`article-text t-body ${lang === 'hi' ? 't-hindi' : ''}`} lang={lang}>
        {lines.map((line) => <p key={line} className="under-text__line">{line}</p>)}
      </div>
      {children({ ...TOOLS, signed, lang })}
    </div>
  );
}
