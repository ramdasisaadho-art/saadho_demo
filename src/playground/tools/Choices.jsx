import { useId } from 'react';
import './choices.css';

/**
 * One of a few, all in sight: the playground's one kind of control.
 * label: what is chosen;  options: the names, or [name, how it is said];  onChoose(name)
 * children: what else belongs to it, after them
 */
export function Choices({ label, options, value, onChoose, children }) {
  const id = useId();
  return (
    <div className="choices" role="radiogroup" aria-labelledby={id}>
      <p className="choices__label t-label" id={id}>{label}</p>
      <div className="choices__row">
        {options.map((o) => [o].flat()).map(([name, said = name]) => (
          <label key={name} className="choices__one t-meta">
            <input type="radio" name={id} className="choices__radio" checked={name === value} onChange={() => onChoose(name)} />
            {said}
          </label>
        ))}
        {children}
      </div>
    </div>
  );
}
