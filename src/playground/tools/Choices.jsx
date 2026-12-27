import { useId } from 'react';
import './choices.css';

/** Wider than this, in letters, and they are no longer read at a glance: a list to open, in place of a row. Each has its air. */
const AT_A_GLANCE = 66;
const AIR = 4;
export const isLong = (names) => names.join('').length + AIR * names.length > AT_A_GLANCE;

/** A long list, as one word that opens it. options: [[name, how it is said]]; none: what is said while none is chosen */
export function Pick({ options, value, onChoose, none, ...rest }) {
  return (
    <span className="pick t-meta">
      <select className="pick__list" value={value ?? ''} onChange={(e) => onChoose(e.target.value)} {...rest}>
        {!value && <option value="" disabled>{none}</option>}
        {options.map(([name, said]) => <option key={name} value={name}>{said}</option>)}
      </select>
      <span className="chevron" aria-hidden="true" />
    </span>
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
      <span className="pills">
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
