import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms, px, token } from '#lib/motion.js';
import { useEscape } from '#lib/hooks.js';
import { unfold } from '#lib/unfold.js';
import { Section } from '#sections/parts/Section.jsx';
import { RoleBar } from './RoleBar.jsx';
import { RoleFilter } from './RoleFilter.jsx';
import { RoleList } from './RoleList.jsx';
import { RoleOpen } from './RoleOpen.jsx';
import { RolesHead } from './RolesHead.jsx';
import { useRoleInPlace } from './useRoleInPlace.js';
import './walk-roles.css';

/** The room for the filter over the list, where the page is taken back to the list's beginning, in px. */
const OVER = 96;

/**
 * The roles as the list has them: [{ title, gloss, departments: [{ name, roles }] }], a way without a role left out.
 * A department no way names stands with the last
 */
function byWay(roles, ways, told) {
  const all = [...Map.groupBy(roles, (role) => role.department)].map(([name, own]) => ({ name, roles: own }));
  const known = new Set(ways.flat());
  return ways
    .map((names, i) => ({
      title: told[i].title,
      gloss: told[i].gloss,
      departments: all.filter(({ name }) => names.includes(name) || (i === ways.length - 1 && !known.has(name))),
    }))
    .filter(({ departments }) => departments.length);
}

/**
 * The open roles. The head stands in the sky over our volunteers; under them the list, sorted by what one can offer (Tan, Man). A role that is
 * pressed is read in the list's place, with an address of its own (useRoleInPlace). One alone lies open under the head, without a list.
 * words: `roles`;  ways: the items of `ways`, whose first two the list is sorted by;  roles, applyTo: as the page is given them
 */
export function WalkRoles({ words, ways, roles, applyTo }) {
  const stage = useRef(null);
  const list = useRef(null);
  // What the filter says at once, and what the list shows a moment after
  const [chosen, setChosen] = useState(null);
  const [shown, setShown] = useState(null);
  const next = useRef(null);
  const isGoing = useRef(false);

  const all = useMemo(() => byWay(roles, Object.values(words.ways), ways), [roles, words, ways]);
  const departments = all.flatMap((way) => way.departments);
  const inOrder = departments.flatMap((one) => one.roles);
  const inList = shown ? departments.find(({ name }) => name === shown).roles : inOrder;

  const isAlone = roles.length === 1;
  const { role: open, isOpen, openFrom, back, turnTo } = useRoleInPlace(stage, inOrder);
  // (A form that is still on its way back into Apply has had this Escape)
  useEscape(isOpen && !isAlone, () => document.querySelector('[popover]:popover-open') || back());

  // The list goes by light, and the one that was chosen comes; what is under it glides to where that ends
  const choose = async (name) => {
    setChosen(name);
    next.current = name;
    if (isGoing.current || name === shown) return;
    isGoing.current = true;
    const el = list.current;
    const easing = token('--ease-tone');
    const goes = el.animate({ opacity: 0 }, { duration: ms('--dur-quick'), easing, fill: 'forwards' });
    await goes.finished;
    const hadFocus = el.contains(document.activeElement);
    unfold(el, () => flushSync(() => setShown(next.current)), { top: () => px('--nav-h') + OVER });
    goes.cancel();
    el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing });
    isGoing.current = false;
    // Its button is gone with the old list: the keyboard goes to the word that says the same
    if (hadFocus && !el.contains(document.activeElement)) stage.current.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  };

  if (isAlone) {
    return (
      <Section id="roles" column={false}>
        <RolesHead {...words} />
        <RoleOpen role={roles[0]} words={words} form={applyTo(roles[0])} alone />
      </Section>
    );
  }

  const at = inList.findIndex(({ key }) => key === open);
  const steps = at < 0 ? inOrder : inList;
  return (
    <Section id="roles" column={false}>
      <div className="walk-roles" ref={stage} data-open={isOpen || undefined}>
        <div className="walk-roles__all" data-all>
          <RolesHead {...words} />
          <RoleFilter words={words.filters} departments={departments} count={roles.length} chosen={chosen} choose={choose} />
          <div ref={list}>
            <RoleList words={words} ways={all} only={shown} open={openFrom} choose={choose} />
          </div>
        </div>
        <div className="walk-roles__one" data-one>
          <RoleBar words={words} roles={steps} at={steps.findIndex(({ key }) => key === open)} back={back} turnTo={turnTo} />
          {inOrder.map((role) => (
            <RoleOpen key={role.key} role={role} words={words} form={applyTo(role)} isOn={role.key === open} />
          ))}
        </div>
      </div>
    </Section>
  );
}
