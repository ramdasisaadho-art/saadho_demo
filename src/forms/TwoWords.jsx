import { BrushLine } from '#components/icons/BrushLine.jsx';
import { cx } from '#lib/cx.js';
import './two-words.css';

/**
 * A question answered yes or no, in two quiet words. The one chosen has the brush's line; pressed again it is taken off.
 * words: { question, yes, no };  value: true, false, or null while it is unanswered
 */
export function TwoWords({ id, words, value, onChange }) {
  return (
    <div className="two-words" role="group" aria-labelledby={id}>
      <p className="two-words__question t-statement-s" id={id} data-rise>{words.question}</p>
      <div className="two-words__row" data-rise>
        {[true, false].map((says) => (
          <button
            key={String(says)}
            type="button"
            className={cx('two-words__one t-body', value === says && 'is-on')}
            aria-pressed={value === says}
            onClick={() => onChange(value === says ? null : says)}
          >
            <span>
              {says ? words.yes : words.no}
              <BrushLine />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
