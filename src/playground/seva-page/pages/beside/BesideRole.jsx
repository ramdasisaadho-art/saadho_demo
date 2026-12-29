import { useRef } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { BesideFacts, BesideTag } from './BesideFacts.jsx';
import './beside-role.css';

/** So long a title stands a size smaller, in letters. */
const LONG = 48;

/**
 * A role, whole: what it is about, its requirements and the way to apply, in one column. All roles are in the page like this, for a search
 * and for who comes by an address; only the open one is seen.
 * words: `roles`;  back: closes it;  isAlone: it is the only one there is, and stands under the section's head
 */
export function BesideRole({ role, words: { card, where, detail }, isOpen, isAlone, back, applyTo }) {
  const whole = useRef(null);
  return (
    <article ref={whole} className="seva-beside-role" id={role.key} hidden={!isOpen} aria-labelledby={`${role.key}-name`}>
      {back && (
        <button type="button" className="seva-beside-role__back t-meta t-strong" onClick={back}>
          <ArrowIcon className="icon-arrow--sm" /> {where[role.where]}
        </button>
      )}
      <p className="seva-beside-role__department t-label">{role.department}</p>
      <h3 className={cx('seva-beside-role__name', isAlone || role.title.length > LONG ? 't-title-s' : 't-title')} id={`${role.key}-name`} tabIndex={-1} data-name="">{role.title}</h3>
      <div className="seva-beside-role__facts">
        <BesideFacts role={role} />
        <BesideTag role={role} words={card} />
      </div>
      <p className="seva-beside-role__intro t-highlight">{role.intro}</p>
      <h4 className="seva-beside-role__part t-heading-s">{detail.role}</h4>
      <Points of={role.does} />
      <h4 className="seva-beside-role__part t-heading-s">
        {detail.requirements} <span className="seva-beside-role__count t-body">{role.requirements.length}</span>
      </h4>
      <Points of={role.requirements} />
      {isOpen && (
        <div className="seva-beside-role__apply">
          <FormButton form={applyTo(role)} label={detail.apply} column={whole} />
        </div>
      )}
    </article>
  );
}

const Points = ({ of }) => (
  <ul className="seva-beside-role__points t-body">
    {of.map((point) => (
      <li key={point}>
        <Ornament name="dot" className="seva-beside-role__dot" />
        {point}
      </li>
    ))}
  </ul>
);
