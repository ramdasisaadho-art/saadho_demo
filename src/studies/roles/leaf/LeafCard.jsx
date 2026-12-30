import { MoreLink } from '#components/MoreLink.jsx';
import { cx } from '#lib/cx.js';
import '#sections/parts/quiet-card.css';
import { LeafTag } from './LeafTag.jsx';
import './leaf-card.css';

/**
 * A role in the list. All of it is pressed; the keyboard and a screen reader have its title for that.
 * place: { name }, where it is done;  words: the roles' `card`;  isOn: it is the one on the leaf, whose id is `leaf`;  onRead(press): it is to be read
 */
export function LeafCard({ role: { key, title, line, stipend, time, place: town }, place, words, isOn, leaf, onRead }) {
  return (
    <article className={cx('roles-leaf-card quiet-card', isOn && 'is-on')} id={key} data-role={key}>
      <h3 className="t-heading">
        <button type="button" className="roles-leaf-card__title" aria-controls={leaf} aria-current={isOn ? 'true' : undefined} onClick={onRead}>
          {title}
        </button>
      </h3>
      {line && <p className="roles-leaf-card__line t-body-s">{line}</p>}
      <p className="roles-leaf-card__facts t-body-s">
        <LeafTag stipend={stipend} words={words} />
        <span>{time}</span>
      </p>
      <p className="t-body-s">{place.name} · {town}</p>
      <MoreLink label={words.button} second className="roles-leaf-card__more" />
    </article>
  );
}
