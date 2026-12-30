import { useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { formFor } from '#sections/Roles/formFor.js';
import { formIdOf } from '#sections/Roles/roleForm.js';
import { LeafTag } from './LeafTag.jsx';
import './leaf-paper.css';

/** From so many on, points stand in two columns, where there is room. */
const MANY = 9;

/**
 * A leaf of paper with one role on it: what it is called, when and where; then one line with two tabs, the role and what it asks for, and Apply; under
 * that the half that is chosen. The role's own half has its opening words, the longer description and what one does. The leaf is as long as what is on it,
 * and while one reads it the tabs stay under the header; Apply stands beside them, or, where the leaf has taken the list's place, at the screen's foot with
 * the way back. Another role, or the other half, turns the leaf (useLeafTurns): the old words lift away and the new ones rise into place.
 * roles:      all of them;  turned: useLeafTurns': which is on it, and what is leaving it
 * places:     { ashram: { name }, … }: where they are done;  form: the application, which is made out for the role (formFor.js)
 * ref:        the leaf's
 * back:       { label, onClick }: the way back to the list, where the leaf has taken its place (shown by the CSS)
 */
export function LeafPaper({ id, roles, turned, words, places, form, ref, back }) {
  const { at, tab, was, choose } = turned;
  const role = roles[at];
  const { detail } = words;
  const heads = useRef(null);
  const stateOf = (i, half) => {
    const isIt = (one) => one?.at === i && (!half || one.tab === half);
    return isIt({ at, tab }) ? 'asked' : isIt(was) ? 'leaving' : undefined;
  };
  const said = (i, half) => {
    const state = stateOf(i, half);
    return { 'data-state': state, 'data-comes': (state === 'asked' && Boolean(was)) || undefined, inert: state !== 'asked' };
  };
  const titleOf = (one) => `${id}-${one.key}`;

  return (
    <div ref={ref} id={id} className="roles-leaf-paper" role="region" aria-labelledby={titleOf(role)}>
      <div ref={heads} className="roles-leaf-paper__heads" aria-live="polite">
        {roles.map((one, i) => (
          <div key={one.key} className="roles-leaf-paper__head" {...said(i)}>
            <p className="roles-leaf-paper__label t-label">{one.department}</p>
            <h3 id={titleOf(one)} className="roles-leaf-paper__title t-heading-l" tabIndex={-1}>{one.title}</h3>
            <p className="roles-leaf-paper__facts t-body-s">
              <LeafTag className="roles-leaf-paper__tag" stipend={one.stipend} words={words.card} />
              <span>{one.time}</span>
              <span className="roles-leaf-paper__place">{places[one.where].name} · {one.place}</span>
            </p>
          </div>
        ))}
      </div>
      <div className="roles-leaf-paper__line">
        <Tabs
          className="roles-leaf-paper__tabs"
          items={[
            { id: 'role', label: detail.role },
            { id: 'requirements', label: <>{detail.requirements} <span className="roles-leaf-paper__count">{role.requirements.length}</span></> },
          ]}
          value={tab}
          onChange={choose}
          label={role.title}
        >
          <div className="roles-leaf-paper__halves">
            {roles.map((one, i) => [
              <div key={`${one.key} role`} className="roles-leaf-paper__half" {...said(i, 'role')}>
                <p className="roles-leaf-paper__intro t-highlight">{one.intro}</p>
                {one.about.length > 0 && (
                  <div className="roles-leaf-paper__about t-body">
                    {one.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                )}
                <Points points={one.does} />
              </div>,
              <div key={`${one.key} requirements`} className="roles-leaf-paper__half" {...said(i, 'requirements')}>
                <Points points={one.requirements} />
              </div>,
            ])}
          </div>
        </Tabs>
        <div className="roles-leaf-paper__foot">
          {back && (
            <button type="button" className="roles-leaf-paper__back t-body-s" onClick={back.onClick}>
              <PenIcon name="down" />
              {back.label}
            </button>
          )}
          <div className="roles-leaf-paper__apply">
            <FormButton key={role.key} id={formIdOf(role.key)} form={formFor(form, role)} label={detail.apply} column={heads} />
          </div>
        </div>
      </div>
    </div>
  );
}

const Points = ({ points }) => (
  <ul className="roles-leaf-paper__points t-body" data-many={points.length >= MANY || undefined}>
    {points.map((point) => <li key={point}>{point}</li>)}
  </ul>
);
