import { useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { SoftScroll } from '#components/SoftScroll.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { RoleTag } from './RoleTag.jsx';
import './role-leaf.css';

/**
 * A leaf of paper with one role on it: what it is called, when and where, why; then one line with two tabs, the role and what it asks for,
 * and Apply at its right; under that the list of the tab. Another role turns the leaf (useAsk): the words of the old one lift away and the new ones
 * rise into place. That one line is not turned, for it is the same line: it stands still for every role and both tabs, as all heads lie in one
 * place, which is as high as the highest of them needs.
 * roles:      all of them;  at, was: which is on it, and which is leaving it
 * refs:       { leaf, pages }: what useAsk measures
 * back:       { label, onClick, ref }: the way back to the list, where the leaf has taken its place (shown by the CSS, on a phone)
 */
export function RoleLeaf({ id, roles, at, was, words, applyTo, refs, back }) {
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
    <div ref={refs.leaf} id={id} className="seva-brush-leaf" role="region" aria-labelledby={titleOf(role)}>
      {back && (
        <button type="button" ref={back.ref} className="seva-brush-leaf__back t-body-s" onClick={back.onClick}>
          <PenIcon name="down" />
          {back.label}
        </button>
      )}
      <div ref={heads} className="seva-brush-leaf__heads" aria-live="polite">
        {roles.map((one, i) => (
          <div key={one.key} className="seva-brush-leaf__head" data-state={stateOf(i)} inert={i !== at}>
            <div className="seva-brush-leaf__label">
              <p className="t-label">{one.department}</p>
              <RoleTag stipend={one.stipend} words={words.card} />
            </div>
            <h3 id={titleOf(one)} className="seva-brush-leaf__title t-heading-l">{one.title}</h3>
            <p className="seva-brush-leaf__facts t-body-s">
              <span>{one.time}</span>
              <span>{words.where[one.where]} · {one.place}</span>
            </p>
            <p className="seva-brush-leaf__intro t-highlight">{one.intro}</p>
          </div>
        ))}
      </div>
      <div className="seva-brush-leaf__line">
        <Tabs
          className="seva-brush-leaf__tabs"
          items={[
            { id: 'role', label: detail.role },
            { id: 'requirements', label: <>{detail.requirements} <span className="seva-brush-leaf__count">{role.requirements.length}</span></> },
          ]}
          value={tabOf(role)}
          onChange={(tab) => setTabs({ ...tabs, [role.key]: tab })}
          label={role.title}
        >
          <SoftScroll className="seva-brush-leaf__scroll" ref={scroll} label={role.title}>
            <div ref={refs.pages} className="seva-brush-leaf__pages">
              {roles.map((one, i) => (
                <div key={one.key} className="seva-brush-leaf__page" data-state={stateOf(i)} inert={i !== at}>
                  {[['role', one.does], ['requirements', one.requirements]].map(([tab, points]) => (
                    <ul key={tab} ref={i === at && tabOf(one) === tab ? list : undefined} className="seva-brush-leaf__points t-body" data-on={tabOf(one) === tab || undefined} inert={tabOf(one) !== tab}>
                      {points.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  ))}
                </div>
              ))}
            </div>
          </SoftScroll>
        </Tabs>
        <div className="seva-brush-leaf__apply">
          <FormButton key={role.key} form={applyTo(role)} label={detail.apply} />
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
