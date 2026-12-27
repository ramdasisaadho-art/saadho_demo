import { Ornament } from '#components/icons/Ornament.jsx';
import './choice-list.css';

// Not quite round, as a brush goes about
const RING = 'M12.2 2.2C17.6 2 21.9 6.3 21.8 11.8 21.9 17.4 17.7 21.7 12.1 21.8 6.5 21.9 2.3 17.7 2.2 12.2 2.1 6.7 6.4 2.4 12.2 2.2Z';

/**
 * A question with all its answers in sight, as many to choose as one likes. In each chosen one's ring a flame is lit.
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
              <span className="choice-list__ring">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path className="choice-list__circle" d={RING} /></svg>
                <Ornament name={choice === none ? 'dot' : 'flame'} drawn={chosen.includes(choice)} />
              </span>
              <span data-carry={choice === chosen[0] ? 'completed' : undefined}>{choice}</span>
            </label>
            {choice === none && <span className="choice-list__error t-meta" id={`${id}-error`} aria-live="polite">{error}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
