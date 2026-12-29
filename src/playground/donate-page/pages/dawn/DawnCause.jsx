import { BrushLine } from '#components/icons/BrushLine.jsx';
import { FieldChevron } from '#forms/fields/InkField.jsx';
import './dawn-cause.css';

/**
 * "Your offering goes to [Annadanam ⌄]": the cause is a word in the line, with the real list lying over it, so that it works with every keyboard and a phone shows
 * its own. Changed from elsewhere, the word becomes the other by its light. note: why it has changed
 */
export function DawnCause({ label, causes, value, note, onChange }) {
  const { name } = causes.find(({ key }) => key === value);
  return (
    <div className="dawn-cause">
      <p className="dawn-cause__line t-statement-s">
        <span aria-hidden="true">{label}</span>{' '}
        <span className="dawn-cause__word">
          <span key={value} className="dawn-room__turns" aria-hidden="true">{name}</span>
          <FieldChevron />
          <BrushLine />
          <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
            {causes.map((cause) => <option key={cause.key} value={cause.key}>{cause.name}</option>)}
          </select>
        </span>
      </p>
      <p className="dawn-cause__note t-body-s" role="status">{note && <span className="dawn-room__turns">{note}</span>}</p>
    </div>
  );
}
