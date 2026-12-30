import { useState } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { rupees } from '../../given/giving.js';
import './amounts.css';

/** A few amounts on one quiet line, so that one sees at once what the button under it is for. One may be chosen, with the brush's line under it; pressed again it is let go. */
export function Amounts({ label, amounts }) {
  const [amount, setAmount] = useState(null);
  return (
    <div className="round-amounts" role="group" aria-label={label}>
      {amounts.map((one) => (
        <button key={one} type="button" className="round-amounts__one t-highlight" aria-pressed={one === amount} onClick={() => setAmount(one === amount ? null : one)}>
          <span className="round-amounts__figure">
            {rupees(one)}
            <BrushLine />
          </span>
        </button>
      ))}
    </div>
  );
}
