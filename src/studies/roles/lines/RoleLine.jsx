import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { arrives } from '#components/arrive/arrives.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Turns } from '#components/Turns.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { formIdOf } from '#sections/Roles/roleForm.js';
import { sheetGrows } from './sheetGrows.js';
import './role-line.css';

/**
 * An open role, as a line of the list that opens where it stands: a sheet of paper grows out of it, and on it unfold what the role is about and one
 * line with its requirements and the way to apply. The requirements unfold under that line, and Apply goes down with their edge. The same press, or
 * Esc, folds it (lineTurns.js moves it, and finds its parts by `data-line`).
 *
 * words: content/site/roles.yaml's;  place: { name }, where it is done;  form: made out for this role (formFor.js)
 * isOpen, turn: whether it is open, and the press
 * alone: it is the only one there is: over its name stands its department, which no group says
 */
export function RoleLine({ role, words, place, form, isOpen, turn, alone = false }) {
  const id = useId();
  const sheet = useRef(null);
  const needs = useRef(null);
  const [showsNeeds, setShowsNeeds] = useState(false);
  const { card, detail } = words;
  const Name = alone ? 'h3' : 'h4';
  const Part = alone ? 'h4' : 'h5';
  const turnNeeds = () => sheetGrows(sheet.current, needs.current, () => flushSync(() => setShowsNeeds(!showsNeeds)));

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
          <button type="button" className="roles-lines-role__cue t-meta t-strong" data-line="cue" id={`${id}-cue`} aria-expanded={isOpen} aria-controls={`${id}-opened`} aria-labelledby={`${id}-cue ${id}-name`} onClick={turn}>
            <Turns is={isOpen ? 'close' : 'open'}>{isOpen ? detail.close : card.button}</Turns>
            <PenIcon name="down" />
          </button>
        </div>

        <div className="roles-lines-role__opened" data-line="opened" id={`${id}-opened`}>
          <div className="roles-lines-role__in">
            <p className="roles-lines-role__intro t-highlight">{role.intro}</p>
            <Part className="roles-lines-role__part t-label">{detail.role}</Part>
            <Points of={role.does} />
            <div className={cx('roles-lines-role__foot', showsNeeds && 'is-open')}>
              <Part className="roles-lines-role__needs-name">
                <button type="button" className="roles-lines-role__turn t-highlight" aria-expanded={showsNeeds} aria-controls={`${id}-needs`} onClick={turnNeeds}>
                  {detail.requirements} <span className="roles-lines-role__count t-meta">{role.requirements.length}</span>
                  <PenIcon name="down" />
                </button>
              </Part>
              <div className="roles-lines-role__needs" id={`${id}-needs`} ref={needs}>
                <Points of={role.requirements} inTwo={role.requirements.length > 3} />
              </div>
              <div className="roles-lines-role__apply">
                <FormButton id={formIdOf(role.key)} form={form} label={detail.apply} />
              </div>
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
