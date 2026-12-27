import { cx } from '#lib/cx.js';
import './grows.css';

/** A field that is as high as its words. onSend: ⌘ and Return, or Ctrl and Return. Everything else is the field's own. */
export function Grows({ className, value, onSend, ref, ...field }) {
  const send = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) onSend(e);
  };
  return (
    <span className={cx('grows', className)} data-words={`${value} `}>
      <textarea ref={ref} rows={1} maxLength={8000} value={value} onKeyDown={send} {...field} />
    </span>
  );
}
