import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { unfold } from '#lib/unfold.js';
import './told-role.css';

/**
 * An open role, told whole: its name, its time and place, what it is about; beside that, in the margin, what is asked, from the height of its name; then Apply.
 * On a narrow screen what is asked is one line right before Apply, with its number, and unfolds where it stands.
 * words: the page's `roles`;  isAway: it is in the page, and not told yet
 */
export function ToldRole({ role, words: { card, where, detail }, form, isAway }) {
  const id = useId();
  const needs = useRef(null);
  const button = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const turn = () => unfold(needs.current, () => flushSync(() => setOpen(!isOpen)));
  const onKeyDown = (e) => {
    if (e.key !== 'Escape' || !isOpen) return;
    button.current.focus({ preventScroll: true });
    turn();
  };

  return (
    <article id={role.key} tabIndex={-1} aria-labelledby={`${id}-name`} className={cx('seva-margin-role', isAway && 'is-away')}>
      <div className="seva-margin-role__main">
        <h4 className="t-title-s" id={`${id}-name`}>{role.title}</h4>
        <div className="seva-margin-role__facts t-body-s">
          <p>
            {/* A line is broken between two of them */}
            {[role.time, where[role.where], role.place].map((fact, i, all) => (
              <span key={i} className="seva-margin-role__fact">{fact}{i < all.length - 1 && ' ·\u00a0'}</span>
            ))}
          </p>
          {role.stipend !== undefined && <span className={cx('seva-margin-role__tag', role.stipend && 'seva-margin-role__tag--stipend')}>{role.stipend ? card.stipend : card.free}</span>}
        </div>
        <p className="seva-margin-role__intro seva-margin-read">{role.intro}</p>
        <h5 className="seva-margin-role__part t-highlight">{detail.role}</h5>
        <Points of={role.does} className="t-body" />
      </div>
      <div className={cx('seva-margin-role__needs', isOpen && 'is-open')} onKeyDown={onKeyDown}>
        <h5 className="seva-margin-role__part seva-margin-role__part--beside t-highlight">
          {detail.requirements} <Count of={role.requirements} />
        </h5>
        <h5 className="seva-margin-role__line">
          <button type="button" ref={button} className="seva-margin-role__turn t-highlight" aria-expanded={isOpen} aria-controls={`${id}-needs`} onClick={turn}>
            <span>{detail.requirements} <Count of={role.requirements} /></span>
            <PenIcon name="down" />
          </button>
        </h5>
        <div className="seva-margin-role__asked" id={`${id}-needs`} ref={needs}>
          <Points of={role.requirements} className="t-body-s" />
        </div>
      </div>
      <div className="seva-margin-role__apply">
        <FormButton form={form} label={detail.apply} />
      </div>
    </article>
  );
}

const Count = ({ of }) => <span className="seva-margin-role__count t-body-s">{of.length}</span>;

const Points = ({ of, className }) => (
  <ul className={cx('seva-margin-points', className)}>
    {of.map((point) => (
      <li key={point}>
        <Ornament name="dot" className="seva-margin-points__dot" />
        {point}
      </li>
    ))}
  </ul>
);
