import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { BetweenFacts, BetweenTag } from './BetweenFacts.jsx';
import { photoOf } from './photos.js';
import './between-role.css';

/** Where a role is done has its photograph */
const PLACES = {
  ashram: photoOf('ashram-courtyard', '50% 60%'),
  city: photoOf('satsang-hero', '40% 30%'),
  home: photoOf('books-by-lamplight', '30% 50%'),
};

/**
 * A role: its line in the list, and under it all there is to say of it, which opens as the lines part: the photograph of its place, what it is about,
 * its requirements, and then the way to apply.
 * words: `roles`;  press: opens it, or closes it; left out, it is the only one there is, and is open
 */
export function BetweenRole({ role, words: { card, where, detail }, isOpen, press, applyTo }) {
  const { key, title, intro, does, requirements } = role;
  const facts = <BetweenFacts role={role} where={where} className="seva-between-role__facts" />;
  const tag = <BetweenTag role={role} words={card} className="seva-between-role__tag" />;
  return (
    <li className={cx('seva-between-role', isOpen && 'is-open', !press && 'seva-between-role--alone')} data-role={key}>
      <article aria-labelledby={`${key}-name`}>
        <div className="seva-between-role__line" data-glides="">
          <h3 className="seva-between-role__name t-title" id={`${key}-name`}>
            {press ? (
              <button type="button" className="seva-between-role__press" aria-expanded={isOpen} aria-controls={key} onClick={press}>{title}</button>
            ) : title}
          </h3>
          {press && facts}
          {press && tag}
          {press && <span className="seva-between-role__sign"><ArrowIcon /></span>}
        </div>
        <div className="seva-between-role__all" id={key} data-leaf="">
          <div className="seva-between-role__frame"><Photo photo={PLACES[role.where]} /></div>
          <p className="seva-between-role__intro t-title-s">{intro}</p>
          <div className="seva-between-role__parts">
            <Points title={detail.role} of={does} />
            <Points title={detail.requirements} of={requirements} />
            <div className="seva-between-role__apply">
              {facts}
              {tag}
              <FormButton form={applyTo(role)} label={detail.apply} />
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

const Points = ({ title, of }) => (
  <div>
    <h4 className="seva-between-role__part t-heading">{title}</h4>
    <ul className="seva-between-role__points t-body">
      {of.map((point) => (
        <li key={point}>
          <Ornament name="dot" className="seva-between-role__dot" />
          {point}
        </li>
      ))}
    </ul>
  </div>
);
