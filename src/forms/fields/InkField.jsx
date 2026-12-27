import { cx } from '#lib/cx.js';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import './ink-field.css';

export function FieldChevron() {
  return <svg className="hp-field__chevron" viewBox="0 0 11 7" aria-hidden="true"><path d="M1 1.2Q3.4 3.4 5.5 5.4Q7.8 3 10 1.2" /></svg>;
}

/** name: what it asks for. Its line goes by that name where the sheet carries it to another place (UnfoldMotion.change).
    slim: what is missing is said smaller on a phone, so that it stays on one line with a name of two words */
export function InkField({ id, name, label, messages, error, half, slim, children }) {
  return (
    <div className={cx('hp-field', half && 'hp-field--half', slim && 'hp-field--slim', error && 'is-wrong')} data-sheet-field data-rise>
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
