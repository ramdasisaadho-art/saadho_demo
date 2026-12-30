import { cx } from '#lib/cx.js';
import './role-facts.css';

/**
 * What one weighs a role by: whether it has a stipend (nothing where that isn't known), its time, and where. Spans, so that it can stand in a paragraph.
 * words: { stipend, free };  where: what the place is called, where it is done
 */
export function RoleFacts({ role: { stipend, time, place }, where, words, className, ...rest }) {
  return (
    <span className={cx('roles-cards-facts t-body-s', className)} {...rest}>
      {stipend !== undefined && (
        <span className="roles-cards-facts__tag" data-stipend={stipend || undefined}>{stipend ? words.stipend : words.free}</span>
      )}
      <span className="roles-cards-facts__time">{time}</span>
      <span>{where} · {place}</span>
    </span>
  );
}
