import { cx } from '#lib/cx.js';
import { MoreLink } from '#components/MoreLink.jsx';
import '#sections/parts/quiet-card.css';
import { RoleTag } from './RoleTag.jsx';
import './role-card.css';

/**
 * A role in the list. All of it is pressed; the keyboard and a screen reader have its title for that.
 * isOn: it is the one on the leaf, whose id is `leaf`;  onRead(card): it is to be read
 */
export function RoleCard({ role, words, isOn, leaf, onRead }) {
  const read = (e) => onRead(e.currentTarget.closest('article'));
  return (
    <article className={cx('seva-brush-card quiet-card', isOn && 'is-on')} data-role={role.key}>
      <h3 className="t-heading">
        <button type="button" className="seva-brush-card__title" aria-controls={leaf} aria-current={isOn ? 'true' : undefined} onClick={read}>
          {role.title}
        </button>
      </h3>
      <p className="seva-brush-card__line t-body-s">{role.line}</p>
      <p className="seva-brush-card__facts t-body-s">
        <RoleTag stipend={role.stipend} words={words.card} />
        <span>{role.time}</span>
      </p>
      <p className="t-body-s">{words.where[role.where]} · {role.place}</p>
      <MoreLink label={words.card.button} second className="seva-brush-card__more" />
    </article>
  );
}
