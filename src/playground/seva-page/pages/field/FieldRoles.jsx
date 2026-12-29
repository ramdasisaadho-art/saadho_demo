import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Chip } from '#components/Chip.jsx';
import { afterTransitions, comesUp, onceDone } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';
import { MoreFoot } from '#sections/parts/list/more/MoreFoot.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { RoleCard } from './RoleCard.jsx';
import './field-roles.css';

/** How many stand in the list at first, and how many a press adds. */
const FEW = 9;

/** The open roles: the departments to narrow them by, and a card for each, which grows into the role's sheet. One role alone lies across the page. */
export function FieldRoles({ words, roles, applyTo }) {
  const list = useRef(null);
  // The department that is chosen, and the one the list shows: the list goes by light before the new one comes
  const [chosen, choose] = useState(null);
  const [shown, setShown] = useState({ department: null, count: FEW });
  const turns = chosen !== shown.department;
  const inDepartment = shown.department ? roles.filter((role) => role.department === shown.department) : roles;
  const items = inDepartment.slice(0, shown.count);
  const moves = useRef({ comes: (cards) => cards.forEach(comesUp) });
  const grown = useListGrown(list, items.length, moves);
  const isOne = roles.length === 1;

  useEffect(() => {
    if (!turns) return undefined;
    return onceDone(afterTransitions(list.current, (t) => t.effect.target === list.current), () =>
      unfold(list.current, () => flushSync(() => setShown({ department: chosen, count: FEW }))),
    );
  }, [turns, chosen]);

  const more = () => {
    grown.older();
    unfold(list.current, () => flushSync(() => setShown((now) => ({ ...now, count: now.count + FEW }))));
  };

  return (
    <Section id="roles" surface="sand" column={false}>
      <SectionHead id="roles" className="field-roles__head" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} />
      {!isOne && <Departments words={words.filters} roles={roles} chosen={chosen} onChoose={choose} />}
      <ul ref={list} className="field-roles" data-one={isOne || undefined} data-turns={turns || undefined}>
        {items.map((role) => (
          <li key={role.key}>
            <RoleCard role={role} words={words} form={applyTo(role)} wide={isOne} />
          </li>
        ))}
      </ul>
      <MoreFoot words={words} items={items} first={0} total={inDepartment.length} older={items.length < inDepartment.length && more} />
    </Section>
  );
}

/** All of them, or those of one department: each with how many there are. On a narrow screen one line, which slides sideways. */
function Departments({ words, roles, chosen, onChoose }) {
  const counts = new Map();
  for (const { department } of roles) counts.set(department, (counts.get(department) ?? 0) + 1);
  const chip = (department, name, count) => (
    <Chip
      key={name}
      on={chosen === department}
      aria-pressed={chosen === department}
      count={count}
      onClick={(e) => {
        onChoose(department);
        // One that is half out of sight comes in whole
        e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      }}
    >
      {name}
    </Chip>
  );
  return (
    <div className="field-departments no-bar">
      {chip(null, words.all, roles.length)}
      <span className="field-departments__name t-label" id="field-departments">{words.departments}</span>
      <div className="field-departments__all" role="group" aria-labelledby="field-departments">
        {[...counts].map(([department, count]) => chip(department, department, count))}
      </div>
    </div>
  );
}
