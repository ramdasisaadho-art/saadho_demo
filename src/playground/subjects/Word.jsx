import { cx } from '#lib/cx.js';

/**
 * One word to press, wherever it stands: in the row, or in what opens (useWordsMove knows it by its data-key).
 * item: { key, name, isTopic, opens }: a topic is in the serif; `opens`: it unfolds something
 * on: it is on show;  open: what it unfolds is there;  away: it has no place just now
 */
export function Word({ item: { key, name, isTopic, opens }, on, open, away, onPress }) {
  return (
    <li data-key={key} data-away={away || undefined} inert={away} className={cx('word', on && 'is-on', open && 'is-open', isTopic && 'word--topic')}>
      <button
        type="button"
        className={cx('word__press', isTopic ? 't-statement-s' : 't-body-s')}
        aria-expanded={opens ? Boolean(open) : undefined}
        aria-current={on && !opens ? 'true' : undefined}
        onClick={() => onPress(key)}
      >
        <span className="word__name">{name}</span>
      </button>
    </li>
  );
}
