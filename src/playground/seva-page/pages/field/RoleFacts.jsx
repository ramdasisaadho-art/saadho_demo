import { cx } from '#lib/cx.js';
import './role-facts.css';

/** What one weighs a role by: whether it has a stipend (nothing where that isn't known), its time, and where. Spans, so that it can stand in a paragraph. */
export function RoleFacts({ role, words, className }) {
  const { stipend, time, where, place } = role;
  return (
    <span className={cx('field-facts t-body-s', className)}>
      {stipend !== undefined && (
        <span className="field-facts__tag" data-stipend={stipend || undefined}>{stipend ? words.card.stipend : words.card.free}</span>
      )}
      <span className="field-facts__time">{time}</span>
      <span>{words.where[where]} · {place}</span>
    </span>
  );
}
