import { ChoiceIcon } from '#components/icons/PenIcon.jsx';
import './two-words.css';

/**
 * A question answered yes or no, in two quiet words. A bead lies in the ring of the one chosen; pressed again it is taken out.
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
            className="two-words__one t-body"
            aria-pressed={value === says}
            onClick={() => onChange(value === says ? null : says)}
          >
            <ChoiceIcon either />
            {says ? words.yes : words.no}
          </button>
        ))}
      </div>
    </div>
  );
}
