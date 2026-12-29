import { useRef } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { photoOf } from './photos.js';
import './passing-role.css';

/** The photograph of each place a role is done at. */
const PHOTO_OF = { ashram: 'ashram-courtyard', city: 'satsang-hero', home: 'nav-teachings' };
/** So long a name stands a size smaller over its open role, in letters. */
const LONG = 48;

/**
 * A role in the list: one line, all of which can be pressed. Open, it reaches from edge to edge of the window: its name goes onto the photograph
 * of its place, and stays there while the role goes by beside it on paper: its intro, what it is about, what it asks, and Apply.
 * How it opens and closes: turnRole.js, which knows its parts by data-part.
 * words: `roles`;  form: applyTo(role);  isAlone: there is no other, and nothing to press;  press(key)
 */
export function PassingRole({ role, words: { card, where, detail }, form, isAlone, isOpen, press }) {
  const paper = useRef(null);
  const { key, title, line, time, place, stipend } = role;
  const Name = isAlone ? 'span' : 'button';
  return (
    <li className={cx('passing-role', title.length > LONG && 'passing-role--long', `passing-role--${role.where}`)} id={key} data-open={isOpen || undefined}>
      <article className="passing-role__whole" aria-labelledby={`${key}-name`}>
        <div className="passing-role__pane" data-nav={isOpen ? 'dark' : undefined}>
          <div className="passing-role__plate" data-part="plate">
            <Photo photo={photoOf(PHOTO_OF[role.where])} className="passing-role__photo" style={{ objectPosition: undefined }} />
          </div>
          <div className="passing-role__line">
            <h3 className="passing-role__title t-heading-l">
              <Name className="passing-role__press" {...(!isAlone && { type: 'button', 'aria-expanded': isOpen, 'aria-controls': `${key}-role`, onClick: () => press(key) })}>
                <span className="passing-role__name" id={`${key}-name`} data-part="name">{title}</span>{' '}
                <span className="passing-role__about" data-part="light">{line}</span>
              </Name>
            </h3>
            <p className="passing-role__facts t-body-s" data-part="light">
              <span>{time}</span>
              <span>{role.where === 'home' ? place : `${where[role.where]}, ${place.split(',')[0]}`}</span>
            </p>
            {stipend !== undefined && (
              <p className={cx('passing-role__tag t-body-s', stipend && 'passing-role__tag--stipend')} data-part="light">{stipend ? card.stipend : card.free}</p>
            )}
            {!isAlone && (
              <span className="passing-role__sign" data-part="light" aria-hidden="true">{isOpen ? <PenIcon name="close" /> : <ArrowIcon />}</span>
            )}
          </div>
        </div>
        <div className="passing-role__paper" id={`${key}-role`} ref={paper} data-part="paper">
          <p className="passing-role__intro t-statement-l">{role.intro}</p>
          <Points name={detail.role} of={role.does} />
          <Points name={detail.requirements} of={role.requirements} />
          <div className="passing-role__apply">
            <FormButton form={form} label={detail.apply} column={paper} />
            {!isAlone && (
              <button type="button" className="passing-role__close t-meta t-strong" onClick={() => press(key)}>{detail.close}</button>
            )}
          </div>
        </div>
      </article>
    </li>
  );
}

function Points({ name, of }) {
  return (
    <>
      <h4 className="passing-role__part t-heading">{name}</h4>
      <ul className="passing-role__points t-body">
        {of.map((point) => (
          <li key={point}>
            <Ornament name="dot" className="passing-role__dot" />
            {point}
          </li>
        ))}
      </ul>
    </>
  );
}
