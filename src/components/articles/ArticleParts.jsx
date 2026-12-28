import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { StepBead } from '#components/icons/StepMark.jsx';
import { cx } from '#lib/cx.js';
import { island } from '#lib/island.jsx';
import { unfold } from '#lib/unfold.js';
import './article-parts.css';

/**
 * What is in a long article: a quiet line over its text, that unfolds into the names of its parts; a press on one leads there.
 * parts: [{ id, name }] (lib/articles/partsOf.js);  name: what the line says;  lang: the article's
 */
export function ArticleParts({ parts, name, lang }) {
  const id = useId();
  const list = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const turn = () => unfold(list.current, () => flushSync(() => setOpen(!isOpen)));
  return (
    <nav className={cx('article-parts t-body', lang === 'hi' && 't-hindi', isOpen && 'is-open')} aria-label={name} lang={lang}>
      <button type="button" className="article-parts__turn t-meta" aria-expanded={isOpen} aria-controls={id} onClick={turn}>
        <span className="t-strong">{name}</span>
        <PenIcon name="down" />
      </button>
      <div id={id} ref={list}>
        <ol className="article-parts__list">
          {parts.map((part) => (
            <li key={part.id}>
              <a className="article-parts__part" href={`#${part.id}`}>
                <StepBead className="article-parts__bead" />
                {part.name}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

export default island(ArticleParts);
