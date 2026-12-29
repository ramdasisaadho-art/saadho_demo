import { Photo } from '#components/Photo.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { photoOf } from './photos.js';
import { RoleTag } from './RoleTag.jsx';
import './role-open.css';

/** A photograph of where a role is done. On the site the content names it */
const PLACES = {
  ashram: photoOf('ashram-courtyard', '50% 62%'),
  city: photoOf('seva-moment-8551', '50% 62%'),
  home: photoOf('nav-teachings', '50% 74%'),
};
/** A title longer than this stands a step smaller, in letters. */
const LONG = 40;

/**
 * A role to be read: a photograph of its place, and on its foot a sheet of paper with what it is, what it is about, what it asks for, and Apply.
 * Its words are in the page from the start. isOn: it is the one on show
 * alone: the only role there is: its sheet lies on the photograph of the section's head
 * What comes and goes by light as it opens has data-lit, and its name data-name (useRoleInPlace)
 */
export function RoleOpen({ role, words, form, isOn = true, alone = false }) {
  const { key, title, department, intro, does, requirements, time, where, place, stipend } = role;
  const { detail } = words;
  const id = `role-${key}`;
  return (
    <article className={cx('walk-role', alone && 'walk-role--alone')} id={key} data-on={isOn || undefined} aria-labelledby={id}>
      {!alone && (
        <div className="walk-role__place" data-lit>
          <Photo photo={PLACES[where]} sizes="100vw" />
        </div>
      )}
      <div className="walk-role__sheet" data-sheet>
        <p className="walk-role__department t-label" data-lit>{department}</p>
        <h3 className={cx('walk-role__name', title.length > LONG ? 't-title-s' : 't-title')} id={id} tabIndex={-1} data-name>{title}</h3>
        <p className="walk-role__intro t-highlight-l" data-lit>{intro}</p>
        <div className="walk-role__parts" data-lit>
          <Part name={detail.role} points={does} />
          <Part name={<>{detail.requirements} <span className="walk-role__count">{requirements.length}</span></>} points={requirements} />
          <div className="walk-role__box">
            <p className="t-body-s">{time}</p>
            <p className="t-body-s">{words.where[where]} · {place}</p>
            <RoleTag stipend={stipend} words={words.card} />
            <div className="walk-role__apply">
              <FormButton form={form} label={detail.apply} />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

const Part = ({ name, points }) => (
  <section>
    <h4 className="t-heading">{name}</h4>
    <ul className="walk-role__points t-body">
      {points.map((point) => <li key={point}>{point}</li>)}
    </ul>
  </section>
);
