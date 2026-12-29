import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { photoOf } from './photos.js';
import './among-role.css';

/** Where a role is done, as one sees it beside the open one. On the site the content names it */
const PLACES = {
  ashram: photoOf('ashram-courtyard', '50% 60%'),
  city: photoOf('satsang-hero', '41% 40%'),
  home: photoOf('nav-teachings', '42% 74%'),
};
/** A title longer than this stands a step smaller, in letters. */
const LONG = 40;

const placeOf = ({ where, place }, words) => (where === 'home' ? place : `${words.where[where]}, ${place.split(',')[0]}`);

/** Whether it comes with a stipend or is offered freely; nothing where that isn't known. */
const Tag = ({ role: { stipend }, words }) =>
  stipend === undefined ? null : <span className={cx('among-tag t-body-s', stipend && 'among-tag--stipend')}>{stipend ? words.stipend : words.free}</span>;

/**
 * A role: a card on the wall and, once it is pressed, a sheet as wide as the wall. Both are always here; useRoleGrows makes the one out of the other.
 * words: `roles`;  form: applyTo(role), of the one that is open or was so last;  alone: it is the only one there is, and lies open
 */
export function AmongRole({ role, words, form, isOpen, alone, onOpen, onClose }) {
  const { key, title, intro, does, requirements, time } = role;
  const { card, detail } = words;
  const isLong = title.length > LONG;
  return (
    <article className="among-role" id={key} aria-labelledby={`${key}-name`}>
      {!alone && (
        <button type="button" className="among-role__card" data-card aria-expanded={isOpen} aria-controls={`${key}-sheet`} inert={isOpen} onClick={onOpen}>
          <span data-title className={cx('among-role__name', isLong ? 't-heading' : 't-heading-l')}>{title}</span>
          <span className="among-role__facts t-body-s">
            <span>{time}</span>
            <span>{placeOf(role, words)}</span>
          </span>
          <span className="among-role__foot">
            <Tag role={role} words={card} />
            <ArrowIcon />
          </span>
        </button>
      )}
      <div className="among-role__sheet" data-sheet id={`${key}-sheet`} inert={!isOpen}>
        <div className="among-role__place" data-part><Photo photo={PLACES[role.where]} sizes="(min-width: 1000px) 28vw, 100vw" /></div>
        <div className="among-role__head">
          <h3 className={isLong ? 't-title-s' : 't-title'} id={`${key}-name`} tabIndex={-1} data-name>{title}</h3>
          <p className="among-role__told t-body-s" data-part>
            <span>{time}, {placeOf(role, words)}</span>
            <Tag role={role} words={card} />
          </p>
          <p className="among-role__intro t-statement-m" data-part>{intro}</p>
        </div>
        <Part name={detail.role} points={does} />
        <Part name={detail.requirements} points={requirements}>
          {form && <div className="among-role__apply"><FormButton form={form} label={detail.apply} /></div>}
        </Part>
        {!alone && (
          <button type="button" className="among-role__close" data-part aria-label={detail.close} onClick={onClose}>
            <PenIcon name="close" />
          </button>
        )}
      </div>
    </article>
  );
}

const Part = ({ name, points, children }) => (
  <section className="among-role__part" data-part>
    <h4 className="t-heading">{name}</h4>
    <ul className="among-role__points t-body">
      {points.map((point) => <li key={point}>{point}</li>)}
    </ul>
    {children}
  </section>
);
