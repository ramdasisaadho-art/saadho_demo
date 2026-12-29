import { useId, useRef, useState } from 'react';
import { useEscape } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { useAsk } from '#sections/Faq/useAsk.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { MoreFoot } from '#sections/parts/list/more/MoreFoot.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { BrushTitle } from './BrushTitle.jsx';
import { RoleCard } from './RoleCard.jsx';
import { RoleFilter } from './RoleFilter.jsx';
import { RoleLeaf } from './RoleLeaf.jsx';
import { useLeafInPlace } from './useLeafInPlace.js';
import { useListTurns } from './useListTurns.js';
import './brush-roles.css';

/** How many roles are shown at first, and how many more each time. */
const STEP = 9;

/** [{ name, count }], in the order they first come. */
const departmentsOf = (roles) => [...new Set(roles.map((role) => role.department))].map((name) => ({ name, count: roles.filter((role) => role.department === name).length }));

/**
 * The open roles: a list of cards, and beside it a leaf of paper with the chosen role, its requirements and Apply (RoleLeaf). Where there is
 * no room for both the leaf takes the list's place and gives it back (useLeafInPlace). One role alone needs no list: the head stands beside its leaf.
 */
export function BrushRoles({ words, roles, applyTo }) {
  const isAlone = roles.length < 2;
  const leafId = `${useId()}-leaf`;
  const [leaf, pages, list, side, back] = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];
  const { at, was, ask } = useAsk(roles.length, leaf, pages, side);
  const { isOpen, open, close } = useLeafInPlace({ list: side, leaf, back });
  // On a phone: one has been at a role, and its card is marked
  const [hasBeen, setBeen] = useState(false);
  useEscape(isOpen, close);

  const [department, setDepartment] = useState(null);
  const [shownOf, isLeaving] = useListTurns(list, department);
  const [count, setCount] = useState(STEP);
  const these = shownOf ? roles.filter((role) => role.department === shownOf) : roles;
  const shown = these.slice(0, count);
  const { older } = useListGrown(list, shown.length);

  const read = (role) => (card) => {
    setBeen(true);
    open(card, () => ask(roles.indexOf(role)));
  };
  const choose = (name) => {
    if (name === department) return;
    setDepartment(name);
    setCount(STEP);
    setBeen(false);
    // The leaf shows one of those in the list
    if (name && roles[at].department !== name) ask(roles.findIndex((role) => role.department === name));
  };
  const more = () => {
    older();
    setCount(count + STEP);
  };

  const head = <SectionHead id="roles" eyebrow={words.eyebrow} title={<BrushTitle>{words.heading}</BrushTitle>} intro={words.intro} className="seva-brush-roles__head" />;
  return (
    <Section id="roles" surface="sand" column={false} className="seva-brush-part">
      {!isAlone && head}
      <div className={cx('seva-brush-roles', isAlone && 'seva-brush-roles--one')} data-open={isOpen || isAlone || undefined} data-been={hasBeen || undefined}>
        {isAlone ? head : (
          <div ref={side} className="seva-brush-roles__side">
            <RoleFilter words={words.filters} all={roles.length} departments={departmentsOf(roles)} value={department} choose={choose} />
            <div className="seva-brush-roles__turning" ref={list} data-leaves={isLeaving || undefined}>
              <ul className="seva-brush-roles__list">
                {shown.map((role) => (
                  <li key={role.key} className="arrive">
                    <RoleCard role={role} words={words} isOn={role === roles[at]} leaf={leafId} onRead={read(role)} />
                  </li>
                ))}
              </ul>
              <MoreFoot words={words} items={shown} first={0} total={these.length} older={shown.length < these.length ? more : undefined} />
            </div>
          </div>
        )}
        <RoleLeaf
          id={leafId}
          roles={roles}
          at={at}
          was={was}
          words={words}
          applyTo={applyTo}
          refs={{ leaf, pages }}
          back={isAlone ? undefined : { ref: back, label: department ?? words.filters.all, onClick: close }}
        />
      </div>
    </Section>
  );
}
