import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { formIdOf } from './roleForm.js';
import './open-role.css';

/** A title longer than this stands a step smaller, in letters. */
const LONG = 40;

/** "Ashram, Dharamshala"; from home, only what the role says of its place. */
const placeOf = ({ where, place }, { name }) => (where === 'home' ? place : `${name}, ${place.split(',')[0]}`);

/** Whether it comes with a stipend or is offered freely; nothing where that isn't known. */
const Tag = ({ role: { stipend }, words }) =>
  stipend === undefined ? null : <span className={cx('open-role__tag t-body-s', stipend && 'open-role__tag--stipend')}>{stipend ? words.stipend : words.free}</span>;

/**
 * A role: a card on the wall and, once it is pressed, a sheet as wide as the wall. Both are always here; useRoleGrows makes the one out of the other.
 * words: content/site/roles.yaml's;  place: { name, beside }, where it is done;  form: made out for it (formFor.js), of the one that is open or was so last
 * alone: it is the only one there is, and lies open
 */
export function OpenRole({ role, words, place, form, isOpen, alone, onOpen, onClose }) {
  const { key, title, intro, does, requirements, time } = role;
  const { card, detail } = words;
  const isLong = title.length > LONG;
  // Without script all of them lie there whole, and are to be read
  const isShut = useHydrated() && !isOpen;
  return (
    <article className="open-role" id={key} aria-labelledby={`${key}-name`}>
      {!alone && (
        <button type="button" className="open-role__card" data-card aria-expanded={isOpen} aria-controls={`${key}-sheet`} inert={isOpen} onClick={onOpen}>
          <span data-title className={cx('open-role__name', isLong ? 't-heading' : 't-heading-l')}>{title}</span>
          <span className="open-role__facts t-body-s">
            <span>{time}</span>
            <span>{placeOf(role, place)}</span>
          </span>
          <span className="open-role__foot">
            <Tag role={role} words={card} />
            <ArrowIcon />
          </span>
        </button>
      )}
      <div className="open-role__sheet" data-sheet id={`${key}-sheet`} inert={isShut}>
        <div className="open-role__place" data-part><Photo photo={place.beside} sizes="(min-width: 1000px) 60vw, 100vw" /></div>
        <div className="open-role__head">
          <h3 className={isLong ? 't-title-s' : 't-title'} id={`${key}-name`} tabIndex={-1} data-name>{title}</h3>
          <p className="open-role__told t-body-s" data-part>
            <span>{time}, {placeOf(role, place)}</span>
            <Tag role={role} words={card} />
          </p>
          <p className="open-role__intro t-statement-m" data-part>{intro}</p>
        </div>
        <Part name={detail.role} points={does} />
        <Part name={detail.requirements} points={requirements}>
          {form && <div className="open-role__apply"><FormButton id={formIdOf(key)} form={form} label={detail.apply} /></div>}
        </Part>
        {!alone && (
          <button type="button" className="open-role__close" data-part aria-label={detail.close} onClick={onClose}>
            <PenIcon name="close" />
          </button>
        )}
      </div>
    </article>
  );
}

const Part = ({ name, points, children }) => (
  <section className="open-role__part" data-part>
    <h4 className="t-heading">{name}</h4>
    <ul className="open-role__points t-body">
      {points.map((point) => <li key={point}>{point}</li>)}
    </ul>
    {children}
  </section>
);
