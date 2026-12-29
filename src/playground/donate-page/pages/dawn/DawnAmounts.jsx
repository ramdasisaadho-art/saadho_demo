import { rupees } from '../../given/giving.js';
import './dawn-amounts.css';

/** The amounts, as discs of light in a row: the chosen one is lit from within. In another tab the discs stay, and their figures change by light. */
export function DawnAmounts({ ref, label, amounts, picked, onPick, faultId }) {
  return (
    <div ref={ref} className="dawn-amounts" role="group" aria-label={label} aria-describedby={faultId} style={{ '--count': amounts.length }}>
      {amounts.map((amount, i) => (
        <span key={i} className="dawn-room__rise" style={{ '--i': i + 1 }}>
          <button type="button" className="dawn-amounts__one t-heading" aria-pressed={picked === amount} onClick={() => onPick(amount)}>
            <span key={amount} className="dawn-room__turns">{rupees(amount)}</span>
          </button>
        </span>
      ))}
    </div>
  );
}
