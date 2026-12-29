import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useEscape } from '#lib/hooks.js';
import { afterTransitions, comesUp, onceDone } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { MoreFoot } from '#sections/parts/list/more/MoreFoot.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { PassingFilter } from './PassingFilter.jsx';
import { PassingRole } from './PassingRole.jsx';
import { useOneOpen } from './useOneOpen.js';
import './passing-roles.css';

/** How many stand in the list at first, and how many a press adds. */
const FEW = 9;

/**
 * The open roles: a list without rules, narrowed by plain words. A role opens where its line stands, from one edge of the window to the other
 * (PassingRole.jsx), one at a time, with an address of its own. One role alone stands open.
 */
export function PassingRoles({ words, roles, applyTo }) {
  const list = useRef(null);
  // The department that is chosen, and what the list shows: it goes by light before the new one comes
  const [chosen, setChosen] = useState(null);
  const [shown, setShown] = useState({ department: null, count: FEW });
  const turns = chosen !== shown.department;
  const inDepartment = shown.department ? roles.filter((role) => role.department === shown.department) : roles;
  const items = inDepartment.slice(0, shown.count);
  const moves = useRef({ comes: (articles) => articles.forEach(comesUp) });
  const grown = useListGrown(list, items.length, moves);
  const isOne = roles.length === 1;

  const { open, press, close, drop } = useOneOpen(list, roles.map(({ key }) => key), {
    // One comes to a role by its address that isn't in the list just now
    show: (key) => {
      if (items.some((role) => role.key === key)) return;
      setChosen(null);
      setShown({ department: null, count: Math.max(FEW, roles.findIndex((role) => role.key === key) + 1) });
    },
  });
  // (A form that lies open has had this Escape)
  useEscape(Boolean(open) && !isOne, () => document.querySelector('[popover]:popover-open') || close());

  useEffect(() => {
    if (!turns) return undefined;
    return onceDone(afterTransitions(list.current, (t) => t.effect.target === list.current), () =>
      unfold(list.current, () => flushSync(() => {
        drop();
        setShown({ department: chosen, count: FEW });
      })),
    );
  }, [turns, chosen, drop]);

  const more = () => {
    grown.older();
    unfold(list.current, () => flushSync(() => setShown((now) => ({ ...now, count: now.count + FEW }))));
  };

  return (
    <section className="passing-roles program-section" id="roles" aria-labelledby={headingId('roles')}>
      <div className="container">
        <SectionHead id="roles" className="passing-roles__head" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} />
        {!isOne && <PassingFilter words={words.filters} roles={roles} chosen={chosen} choose={setChosen} />}
      </div>
      <ul ref={list} className="passing-roles__list" data-turns={turns || undefined}>
        {items.map((role) => (
          <PassingRole key={role.key} role={role} words={words} form={applyTo(role)} isAlone={isOne} isOpen={isOne || role.key === open} press={press} />
        ))}
      </ul>
      <MoreFoot words={words} items={items} first={0} total={inDepartment.length} older={items.length < inDepartment.length && more} />
    </section>
  );
}
