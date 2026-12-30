import { ChoiceIcon } from '#components/icons/PenIcon.jsx';
import './eyes-often.css';

/** Once, or each month: two quiet words over the button. A bead lies in the ring of the one chosen. words: { once, monthly };  value: 'once' or 'monthly' */
export function EyesOften({ label, words, value, onChange }) {
  return (
    <div className="eyes-often" role="radiogroup" aria-label={label}>
      {Object.entries(words).map(([key, says]) => (
        <label key={key} className="eyes-often__one t-body-s">
          <input type="radio" name="eyes-often" checked={key === value} onChange={() => onChange(key)} />
          <ChoiceIcon either />
          {/* "(Nitya Dāna)" is left to the giving itself: here there is one line for both */}
          {says.split(' (')[0]}
        </label>
      ))}
    </div>
  );
}
