import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { arrives } from '#components/arrive/arrives.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Turns } from '#components/Turns.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { formIdOf } from '#sections/Roles/roleForm.js';
import { needsTurn } from './needsTurn.js';
import { useLongSheet } from './useLongSheet.js';
import './role-line.css';

/** More points than this stand in two columns, where there is room: the requirements; and what one does, which reads on from the words. */
const FEW_NEEDS = 3;
const FEW_DOES = 5;

/**
 * An open role, as a line of the list that opens where it stands: a sheet of paper grows out of it, and on it unfold what the role is about and one
 * line with its requirements and the way to apply. The requirements unfold under that line, and Apply goes down with their edge. The same press, or
 * Esc, folds it (lineTurns.js moves it, and finds its parts by `data-line`).
 *
 * A sheet longer than the window (useLongSheet.js) keeps that one line at the window's foot until one has come to its place: the requirements, with
 * their number, and Apply. Once the head has gone out of sight, Close is there too, on a phone in the requirements' place. In a shorter sheet the
 * line stands where it stands.
 *
 * words: content/site/roles.yaml's;  place: { name }, where it is done;  form: made out for this role (formFor.js)
 * isOpen, turn: whether it is open, and the press
 * alone: it is the only one there is: over its name stands its department, which no group says
 */
export function RoleLine({ role, words, place, form, isOpen, turn, alone = false }) {
  const id = useId();
  const sheet = useRef(null);
  const cue = useRef(null);
  const name = useRef(null);
  const needs = useRef(null);
  const foot = useRef(null);
  const [showsNeeds, setShowsNeeds] = useState(false);
  const { isLong, isPast } = useLongSheet({ sheet, cue, foot }, isOpen, showsNeeds);
  const { card, detail } = words;
  const Name = alone ? 'h3' : 'h4';
  const Part = alone ? 'h4' : 'h5';
  const turnNeeds = () =>
    needsTurn({ sheet: sheet.current, name: name.current, needs: needs.current, foot: foot.current }, showsNeeds, () => flushSync(() => setShowsNeeds(!showsNeeds)));

  return (
    <li className={cx('roles-lines-role', isOpen && 'is-open')} id={role.key} data-role={role.key} ref={arrives}>
      <div className="roles-lines-role__sheet" data-line="sheet" ref={sheet}>
        <div className="roles-lines-role__head">
          <div className="roles-lines-role__says">
            {alone && <p className="roles-lines-role__department t-label">{role.department}</p>}
            <Name className="t-heading" id={`${id}-name`}>{role.title}</Name>
            {role.line && <p className="roles-lines-role__line t-body-s">{role.line}</p>}
          </div>
          <div className="roles-lines-role__facts t-body-s">
            {role.stipend !== undefined && <p className={cx('roles-lines-role__tag', role.stipend && 'roles-lines-role__tag--stipend')}>{role.stipend ? card.stipend : card.free}</p>}
            <p>{role.time}</p>
            <p>{place.name} · {role.place}</p>
          </div>
          <button type="button" className="roles-lines-role__cue t-meta t-strong" data-line="cue" id={`${id}-cue`} aria-expanded={isOpen} aria-controls={`${id}-opened`} aria-labelledby={`${id}-cue ${id}-name`} onClick={turn} ref={cue}>
            <Turns is={isOpen ? 'close' : 'open'}>{isOpen ? detail.close : card.button}</Turns>
            <PenIcon name="down" />
          </button>
        </div>

        <div className="roles-lines-role__opened" data-line="opened" id={`${id}-opened`}>
          <div className={cx('roles-lines-role__in', isLong && 'is-long', isPast && 'is-past', isPast === false && 'is-back', showsNeeds && 'shows-needs')}>
            <p className="roles-lines-role__intro t-highlight" data-line="opening">{role.intro}</p>
            {role.about.length > 0 && (
              <div className={cx('roles-lines-role__about', 't-body', role.about.length > 1 && 'roles-lines-role__about--in-two')}>
                {role.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            )}
            <Part className="roles-lines-role__part t-label">{detail.role}</Part>
            <Points of={role.does} inTwo={role.does.length > FEW_DOES} />
            <Part className="roles-lines-role__needs-name" data-line="bar" ref={name}>
              <button type="button" className="roles-lines-role__turn t-highlight" aria-expanded={showsNeeds} aria-controls={`${id}-needs`} onClick={turnNeeds}>
                {detail.requirements} <span className="roles-lines-role__count t-meta">{role.requirements.length}</span>
                <PenIcon name="down" />
              </button>
            </Part>
            <div className="roles-lines-role__needs" id={`${id}-needs`} ref={needs}>
              <Points of={role.requirements} inTwo={role.requirements.length > FEW_NEEDS} />
            </div>
            <div className="roles-lines-role__foot" data-line="bar" ref={foot}>
              {isLong && (
                <button type="button" className={cx('roles-lines-role__close t-meta t-strong', isPast && 'is-there')} id={`${id}-close`} aria-labelledby={`${id}-close ${id}-name`} inert={!isPast} onClick={turn}>
                  {detail.close}
                  <PenIcon name="down" />
                </button>
              )}
              <FormButton id={formIdOf(role.key)} form={form} label={detail.apply} />
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

const Points = ({ of, inTwo }) => (
  <ul className={cx('roles-lines-points', 't-body', inTwo && 'roles-lines-points--in-two')}>
    {of.map((point) => (
      <li key={point}>
        <Ornament name="dot" className="roles-lines-points__dot" />
        {point}
      </li>
    ))}
  </ul>
);
