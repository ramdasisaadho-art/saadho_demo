import { useId } from 'react';
import './choices.css';

/** One of many, as one word that opens them. options: [[name, how it is said]]; none: what is said while none is chosen */
export function Pick({ label, options, value, onChoose, none }) {
  return (
    <label className="choices">
      <span className="choices__label t-meta">{label}</span>
      <span className="pick t-meta">
        <select className="pick__list" value={value ?? ''} onChange={(e) => onChoose(e.target.value)}>
          {!value && <option value="" disabled>{none}</option>}
          {options.map(([name, said]) => <option key={name} value={name}>{said}</option>)}
        </select>
        <span className="chevron" aria-hidden="true" />
      </span>
    </label>
  );
}

/**
 * One of a few, all in sight.
 * label: what is chosen;  options: [[name, how it is said]];  onChoose(name);  children: what else belongs to it, after them
 */
export function Choices({ label, options, value, onChoose, children }) {
  const id = useId();
  return (
    <span className="choices" role="radiogroup" aria-labelledby={id}>
      <span className="choices__label t-meta" id={id}>{label}</span>
      <span className="pills no-bar">
        {options.map(([name, said]) => (
          <label key={name} className="pills__one t-meta">
            <input type="radio" name={id} className="pills__radio" checked={name === value} onChange={() => onChoose(name)} />
            {said}
          </label>
        ))}
      </span>
      {children}
    </span>
  );
}
