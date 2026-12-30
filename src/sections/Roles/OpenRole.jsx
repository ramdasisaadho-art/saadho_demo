import { useRef } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { RoleFoot } from './RoleFoot.jsx';
import { RoleStrip } from './RoleStrip.jsx';
import '#sections/parts/section-text.css';
import './open-role.css';

/** A title longer than this stands a step smaller, in letters. */
const LONG = 40;

/** How many lines some points make beside each other, of about so many letters each. */
const linesOf = (points) => points.reduce((lines, { length }) => lines + Math.ceil(length / 36), 0);
/** Apply, which stands under the requirements there, is about as high as so many. */
const APPLY = 3;
/**
 * What the role is and what it asks for stand side by side while both are short, and end at about the same height. Else one of them would be a wall of
 * points, or go far down beside nothing: then they stand under each other, each in two columns. (Told by their letters, so that the page is built that way)
 */
const isPair = (does, requirements) => {
  const [one, other] = [linesOf(does), linesOf(requirements) + APPLY];
  return Math.max(one, other) <= 14 && Math.abs(one - other) <= 5;
};

/** "Ashram, Dharamshala"; from home, only what the role says of its place. */
const placeOf = ({ where, place }, { name }) => (where === 'home' ? place : `${name}, ${place.split(',')[0]}`);

/** Whether it comes with a stipend or is offered freely; nothing where that isn't known. */
const Tag = ({ role: { stipend }, words }) =>
  stipend === undefined ? null : <span className={cx('open-role__tag t-body-s', stipend && 'open-role__tag--stipend')}>{stipend ? words.stipend : words.free}</span>;

/**
 * A role: a card on the wall and, once it is pressed, a sheet as wide as the wall. Both are always here; useRoleGrows makes the one out of the other.
 * A sheet may be longer than the window, and the page goes through it: its photograph, the way out and its foot with Apply stay in sight meanwhile.
 * words: content/site/roles.yaml's;  place: { name, beside }, where it is done;  form: made out for it (formFor.js), of the one that is open or was so last
 * alone: it is the only one there is, and lies open
 */
export function OpenRole({ role, words, place, form, isOpen, alone, onOpen, onClose }) {
  const { key, title, intro, about, does, requirements, time } = role;
  const { card, detail } = words;
  const isLong = title.length > LONG;
  const areBeside = isPair(does, requirements);
  const name = useRef(null);
  const needs = useRef(null);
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
      <div className={cx('open-role__sheet', areBeside && !about.length && 'open-role__sheet--short')} data-sheet id={`${key}-sheet`} inert={isShut}>
        <div className="open-role__place" data-part><Photo photo={place.beside} sizes="(min-width: 1000px) 76vw, 100vw" /></div>
        <div className="open-role__words">
          <div className="open-role__head">
            <h3 className={isLong ? 't-title-s' : 't-title'} id={`${key}-name`} ref={name} tabIndex={-1} data-name>{title}</h3>
            <p className="open-role__told t-body-s" data-part>
              <span>{time}, {placeOf(role, place)}</span>
              <Tag role={role} words={card} />
            </p>
            <p className="open-role__intro t-statement-m" data-part>{intro}</p>
          </div>
          {about.length > 0 && (
            <div className="open-role__about section-text t-body" data-part>
              {about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          )}
          <div className={cx('open-role__parts', areBeside && 'open-role__parts--beside')}>
            <Part name={detail.role} points={does} />
            <Part name={detail.requirements} points={requirements} ref={needs} />
          </div>
          {form && <RoleFoot role={role} form={form} words={detail} needs={needs} count={requirements.length} />}
        </div>
        {!alone && (
          <div className="open-role__out">
            <div className="open-role__bar">
              {form && <RoleStrip title={title} name={name} isOpen={isOpen} />}
              <button type="button" className="open-role__close" data-part aria-label={detail.close} onClick={onClose}>
                <PenIcon name="close" />
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

const Part = ({ name, points, ref }) => (
  <section className="open-role__part" data-part>
    <h4 className="open-role__part-name t-heading" ref={ref} tabIndex={ref && -1}>{name}</h4>
    <ul className="open-role__points t-body">
      {points.map((point) => <li key={point}>{point}</li>)}
    </ul>
  </section>
);
