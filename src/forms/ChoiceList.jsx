import { ChoiceIcon } from '#components/icons/PenIcon.jsx';
import './choice-list.css';

/**
 * A question with all its answers in sight, as many to choose as one likes. Each chosen one's frame has a tick, pressed in clay.
 * words:  { question, choices, none }; `none` stands last, and goes with none of the others
 * chosen: those chosen, in their own order;  error: what is said when none is
 */
export function ChoiceList({ id, words, chosen, error, onChange }) {
  const { question, choices, none } = words;
  const turn = (choice) => {
    if (chosen.includes(choice)) return onChange(chosen.filter((one) => one !== choice));
    onChange(choice === none ? [none] : choices.filter((one) => one === choice || chosen.includes(one)));
  };
  return (
    <div className="choice-list" role="group" aria-labelledby={id} aria-describedby={`${id}-error`} data-sheet-field>
      <p className="choice-list__question t-statement-s" id={id} data-rise>{question}</p>
      <ul className="choice-list__all">
        {[...choices, none].map((choice, i) => (
          <li key={choice} className="choice-list__row" data-rise>
            <label className="choice-list__one t-body">
              <input
                type="checkbox"
                name="completed"
                checked={chosen.includes(choice)}
                aria-describedby={i ? undefined : `${id}-error`}
                aria-invalid={Boolean(error)}
                onChange={() => turn(choice)}
                data-first={i ? undefined : ''}
              />
              <ChoiceIcon />
              <span data-carry={choice === chosen[0] ? 'completed' : undefined}>{choice}</span>
            </label>
            {choice === none && <span className="choice-list__error t-meta" id={`${id}-error`} aria-live="polite">{error}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
