import { useId } from 'react';
import './choices.css';

/** More letters than this and they are no longer read at a glance: a list to open, in place of a row. */
const AT_A_GLANCE = 56;
export const isLong = (names) => names.join('').length > AT_A_GLANCE;

/** A long list, as one word that opens it. options: [[name, how it is said]]; none: what is said while none is chosen */
export function Pick({ options, value, onChoose, none, ...rest }) {
  return (
    <span className="pick tool__press t-meta" data-chosen={value ? '' : undefined}>
      <select className="pick__list" value={value ?? ''} onChange={(e) => onChoose(e.target.value)} {...rest}>
        {!value && <option value="" disabled>{none}</option>}
        {options.map(([name, said]) => <option key={name} value={name}>{said}</option>)}
      </select>
    </span>
  );
}

/**
 * One of a few, all in sight; of many, in a list that opens.
 * label: what is chosen
 * options: the names, or [name, how it is said];  onChoose(name);  children: what else belongs to it, after them
 */
export function Choices({ label, options, value, onChoose, children }) {
  const id = useId();
  const all = options.map((o) => [o].flat()).map(([name, said = name]) => [name, said]);
  const isList = isLong(all.map(([, said]) => said));
  return (
    <div className="choices" role={isList ? 'group' : 'radiogroup'} aria-labelledby={id}>
      <p className="choices__label t-meta tool__quiet" id={id}>{label}</p>
      <div className="choices__row">
        {isList && <Pick options={all} value={value} onChoose={onChoose} none="on its way" aria-labelledby={id} />}
        {!isList && all.map(([name, said]) => (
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
