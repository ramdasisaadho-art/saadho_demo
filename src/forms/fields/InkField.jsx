import { cx } from '#lib/cx.js';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './ink-field.css';

export function FieldChevron() {
  return <PenIcon name="down" className="hp-field__chevron" />;
}

/** name: what it asks for. Its line goes by that name where the sheet carries it to another place (UnfoldMotion.change) */
export function InkField({ id, name, label, messages, error, half, children }) {
  return (
    <div className={cx('hp-field', half && 'hp-field--half', error && 'is-wrong')} data-sheet-field data-rise>
      <div className="hp-field__top t-meta">
        <label className="t-strong" htmlFor={id}>{label}</label>
        <span className="hp-field__messages">
          {Object.values(messages).map((message) => (
            <span key={message} className="hp-field__space" aria-hidden="true">{message}</span>
          ))}
          <span className="hp-field__error" id={`${id}-error`} aria-live="polite">{error}</span>
        </span>
      </div>
      <div className="hp-field__row">
        {children}
        <InkLine className="ink-line--writing" data-carry={`${name}-line`} />
      </div>
    </div>
  );
}
