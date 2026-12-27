import { InkLine } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { AnsweredLine } from './AnsweredLine.jsx';
import './ruled-question.css';

/**
 * Ruled paper to write on: a few lines, and more as they fill (useFoldingQuestion gives `refs` and what is done as one writes).
 * content:    { question, placeholder?, missing, edit? }: what is asked, which stands on the empty page unless that has
 *             words of its own; and what is said if it is left empty
 * labelledBy: the id of the question, where it stands over the page
 * folded:     what was written is a line or two, which a press opens again: onEdit. Without onEdit it never folds
 */
export function RuledQuestion({ id, name, refs, value, content, labelledBy, error, folded, hidden, onInput, onEdit, onScroll }) {
  return (
    <div
      className={cx('hp-write', folded && 'is-folded', error && 'is-wrong')}
      ref={refs.write}
      hidden={hidden}
      data-stay
      data-sheet-field
    >
      <textarea
        id={id}
        ref={refs.text}
        className="t-statement-s"
        name={name}
        value={value}
        onChange={onInput}
        onScroll={onScroll}
        aria-label={labelledBy ? undefined : content.question}
        aria-labelledby={labelledBy}
        aria-describedby={`${id}-error`}
        aria-invalid={error}
        aria-required="true"
        placeholder={content.placeholder ?? content.question}
        data-first
        data-rise
      />
      <InkLine className="ink-line--writing" ref={refs.line} />
      <span ref={refs.rules} aria-hidden="true" />
      {onEdit && (
        <>
          <div ref={refs.mirror} className="hp-write__mirror t-statement-s" aria-hidden="true" />
          <div ref={refs.words} className="hp-write__words t-statement-s" aria-hidden="true" />
          <AnsweredLine className="hp-asked" ref={refs.asked} edit={content.edit} onClick={onEdit} data-first>
            <span className="hp-asked__text t-statement-s" ref={refs.quote} />
          </AnsweredLine>
        </>
      )}
      <span className="hp-write__error t-meta" id={`${id}-error`} aria-live="polite">{error ? content.missing : ''}</span>
    </div>
  );
}
