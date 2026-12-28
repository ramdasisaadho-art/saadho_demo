import { cx } from '#lib/cx.js';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './related-words.css';

/**
 * The words that open a Related study, one under the other: the head and its opening lines, the line that stands out in
 * the clay of the page's labels, and the paragraphs. A study stands them where it likes (a fragment) and gives each its
 * own class too, `<block>__head`, `__note`, `__body`, for what is its own.
 * block:     the study's class, `related-path`
 * children:  what comes between the head and the note
 * The rest is what Related is given (src/sections/Related/related.js, `read`).
 */
export function RelatedWords({ block, id, eyebrow, title, titleEm, lede, note, body, children }) {
  return (
    <>
      <SectionHead className={cx('related-words__head', `${block}__head`)} id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={lede} />
      {children}
      {note && <p className={cx('related-words__note t-label', `${block}__note`)}>{note}</p>}
      {body?.length > 0 && (
        <div className={cx('related-words__body', `${block}__body`)}>
          {body.map((p, i) => (
            <p key={i} className="t-body">
              {p}
            </p>
          ))}
        </div>
      )}
    </>
  );
}
