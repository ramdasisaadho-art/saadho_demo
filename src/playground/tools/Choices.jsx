import { useId } from 'react';
import './choices.css';

/**
 * One of a few, all in sight.
 * label: what is chosen, read aloud alone where the choices say it themselves (isLabelled: false)
 * options: the names, or [name, how it is said];  onChoose(name);  children: what else belongs to it, after them
 */
export function Choices({ label, isLabelled = true, options, value, onChoose, children }) {
  const id = useId();
  return (
    <div className="choices" role="radiogroup" aria-label={isLabelled ? undefined : label} aria-labelledby={isLabelled ? id : undefined}>
      {isLabelled && <p className="choices__label t-meta tool__quiet" id={id}>{label}</p>}
      <div className="choices__row">
        {options.map((o) => [o].flat()).map(([name, said = name]) => (
          <label key={name} className="tool__press choices__one t-meta">
            <input type="radio" name={id} className="choices__radio" checked={name === value} onChange={() => onChoose(name)} />
            {said}
          </label>
        ))}
        {children}
      </div>
    </div>
  );
}
