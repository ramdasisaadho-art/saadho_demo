import { useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { SoftScroll } from '#components/SoftScroll.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { formFor } from '#sections/Roles/formFor.js';
import { formIdOf } from '#sections/Roles/roleForm.js';
import { LeafTag } from './LeafTag.jsx';
import './leaf-paper.css';

/**
 * A leaf of paper with one role on it: what it is called, when and where, why; then one line with two tabs, the role and what it asks for,
 * and Apply at its right; under that the list of the tab. Another role turns the leaf (useAsk): the words of the old one lift away and the new ones
 * rise into place. That one line is not turned, for it is the same line: it stands still for every role and both tabs, as all heads lie in one
 * place, which is as high as the highest of them needs.
 * roles:      all of them;  at, was: which is on it, and which is leaving it
 * places:     { ashram: { name }, … }: where they are done;  form: the application, which is made out for the role (formFor.js)
 * refs:       { leaf, pages }: what useAsk measures
 * back:       { label, onClick, ref }: the way back to the list, where the leaf has taken its place (shown by the CSS, on a phone)
 */
export function LeafPaper({ id, roles, at, was, words, places, form, refs, back }) {
  const role = roles[at];
  const { detail } = words;
  // Which tab each role is at; one that is asked anew begins at the first, one that leaves keeps its own as it goes
  const [tabs, setTabs] = useState({});
  const [last, setLast] = useState(at);
  if (last !== at) {
    setLast(at);
    setTabs((all) => ({ ...all, [role.key]: 'role' }));
  }
  const tabOf = ({ key }) => tabs[key] ?? 'role';
  const heads = useRef(null);
  const scroll = useRef(null);
  const list = useRef(null);
  useLeafMeasures(refs.leaf, { heads, scroll, list }, `${at} ${tabOf(role)}`);
  useLayoutEffect(() => {
    scroll.current.scrollTop = 0;
  }, [at, tabs]);
  const stateOf = (i) => (i === at ? 'asked' : i === was ? 'leaving' : undefined);
  const titleOf = (one) => `${id}-${one.key}`;

  return (
    <div ref={refs.leaf} id={id} className="roles-leaf-paper" role="region" aria-labelledby={titleOf(role)}>
      {back && (
        <button type="button" ref={back.ref} className="roles-leaf-paper__back t-body-s" onClick={back.onClick}>
          <PenIcon name="down" />
          {back.label}
        </button>
      )}
      <div ref={heads} className="roles-leaf-paper__heads" aria-live="polite">
        {roles.map((one, i) => (
          <div key={one.key} className="roles-leaf-paper__head" data-state={stateOf(i)} inert={i !== at}>
            <div className="roles-leaf-paper__label">
              <p className="t-label">{one.department}</p>
              <LeafTag stipend={one.stipend} words={words.card} />
            </div>
            <h3 id={titleOf(one)} className="roles-leaf-paper__title t-heading-l">{one.title}</h3>
            <p className="roles-leaf-paper__facts t-body-s">
              <span>{one.time}</span>
              <span>{places[one.where].name} · {one.place}</span>
            </p>
            <p className="roles-leaf-paper__intro t-highlight">{one.intro}</p>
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
          value={tabOf(role)}
          onChange={(tab) => setTabs({ ...tabs, [role.key]: tab })}
          label={role.title}
        >
          <SoftScroll className="roles-leaf-paper__scroll" ref={scroll} label={role.title}>
            <div ref={refs.pages} className="roles-leaf-paper__pages">
              {roles.map((one, i) => (
                <div key={one.key} className="roles-leaf-paper__page" data-state={stateOf(i)} inert={i !== at}>
                  {[['role', one.does], ['requirements', one.requirements]].map(([tab, points]) => (
                    <ul key={tab} ref={i === at && tabOf(one) === tab ? list : undefined} className="roles-leaf-paper__points t-body" data-on={tabOf(one) === tab || undefined} inert={tabOf(one) !== tab}>
                      {points.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  ))}
                </div>
              ))}
            </div>
          </SoftScroll>
        </Tabs>
        <div className="roles-leaf-paper__apply">
          <FormButton key={role.key} id={formIdOf(role.key)} form={formFor(form, role)} label={detail.apply} column={heads} />
        </div>
      </div>
    </div>
  );
}

/**
 * What the CSS has to know of the leaf to say how much of it the window has room for: how far down it its list begins (--leaf-above), and how
 * high that list is (--leaf-tab). on: which list it is, as a word
 */
function useLeafMeasures(leaf, { heads, scroll, list }, on) {
  useLayoutEffect(() => {
    const put = (name, value) => leaf.current.style.setProperty(name, `${Math.round(value)}px`);
    const measure = () => {
      put('--leaf-above', scroll.current.getBoundingClientRect().top - leaf.current.getBoundingClientRect().top);
      put('--leaf-tab', list.current.offsetHeight);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(heads.current);
    watch.observe(list.current);
    return () => watch.disconnect();
  }, [leaf, heads, scroll, list, on]);
}
