import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Chip } from '#components/Chip.jsx';
import { comesUp, ms, token } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';
import { formFor } from '#sections/Roles/formFor.js';
import { closeForm } from '#sections/Roles/roleForm.js';
import { useRoleAddress } from '#sections/Roles/useRoleAddress.js';
import { useInSight } from '#sections/parts/list/find/useInSight.js';
import { MoreFoot } from '#sections/parts/list/more/MoreFoot.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/ground-grows.css';
import { RoleCard } from './RoleCard.jsx';
import { formIdOf } from './RoleSheet.jsx';
import './roles-cards.css';

/** How many stand in the list at first, and how many a press adds. */
const FEW = 9;

/** Brings a card to the middle of the window, unless some of it is to be seen there. */
function bringIn(card) {
  const { top, bottom } = card.getBoundingClientRect();
  if (bottom < 0 || top > window.innerHeight) card.scrollIntoView({ block: 'center', behavior: 'instant' });
}

/**
 * The list becomes another, and is never gone in between: a picture of what it was lies over it and goes by light as the new one comes, so that the
 * papers seem to stay and only what is written on them changes. All that is under it glides to its new place.
 */
function dissolve(list, change) {
  const how = { duration: ms('--dur-draw'), easing: token('--ease-tone') };
  const was = list.cloneNode(true);
  const { opacity } = getComputedStyle(list);
  was.classList.add('roles-cards--was');
  was.inert = true;
  was.ariaHidden = 'true';
  was.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  list.before(was);
  was.animate({ opacity: [opacity, 0] }, how).onfinish = () => was.remove();
  unfold(list, change);
  list.animate({ opacity: [0, 1] }, how);
}

/**
 * The open roles: the departments to narrow them by, and a card for each, which grows into the role's sheet. One role alone lies across the page; while
 * there is none, a sentence says so in the place of the opening line.
 * Given what every design of the roles is (src/sections/Roles/roles.js, `read`): roles, words, places and form as RolesWall has them.
 */
export function RolesCards({ id, eyebrow, title, titleEm, intro, roles, words, places, form }) {
  const list = useRef(null);
  const [{ department, count }, setShown] = useState({ department: null, count: FEW });
  const inDepartment = department ? roles.filter((role) => role.department === department) : roles;
  const items = inDepartment.slice(0, count);
  const moves = useRef({ comes: (cards) => cards.forEach(comesUp) });
  const grown = useListGrown(list, items.length, moves);
  const isOne = roles.length === 1;
  const departments = [...Map.groupBy(roles, (role) => role.department)].map(([name, own]) => ({ name, count: own.length }));

  const choose = (name) => name !== department && dissolve(list.current, () => flushSync(() => setShown({ department: name, count: FEW })));
  const more = () => {
    grown.older();
    unfold(list.current, () => flushSync(() => setShown((now) => ({ ...now, count: now.count + FEW }))));
  };

  // ---------- One is open, and has an address ----------
  const [open, setOpen] = useState(null);
  const { read, close } = useRoleAddress(roles.map((role) => role.key), open, (key) => {
    // Back, while the form lies over the role: it is the form that goes, and the role stays
    if (!key && closeForm(formIdOf(open))) return false;
    if (key) {
      // One comes by its address: it may be further down than the list goes, or in another department
      if (!items.some((role) => role.key === key)) {
        flushSync(() => setShown({ department: null, count: Math.ceil((roles.findIndex((role) => role.key === key) + 1) / FEW) * FEW }));
      }
      bringIn(document.getElementById(key));
    }
    setOpen(key);
    return true;
  });

  return (
    <Section id={id} surface="sand" column={false} className="ground-grows">
      <SectionHead id={id} className="roles-cards__head" eyebrow={eyebrow} title={title} titleEm={titleEm} intro={roles.length ? intro : words.list.none} />
      {roles.length > 0 && (
        <>
          {departments.length > 1 && <Departments id={`${id}-departments`} words={words.filters} departments={departments} total={roles.length} chosen={department} onChoose={choose} />}
          <div className="roles-cards__room">
            <ul ref={list} className="roles-cards" data-one={isOne || undefined}>
              {items.map((role) => (
                <li key={role.key} className="roles-cards__one">
                  <RoleCard
                    role={role}
                    words={words}
                    where={places[role.where].name}
                    form={formFor(form, role)}
                    wide={isOne}
                    isOpen={open === role.key}
                    onOpen={() => read(role.key)}
                    onClose={close}
                  />
                </li>
              ))}
            </ul>
          </div>
          <MoreFoot words={words} items={items} first={0} total={inDepartment.length} older={items.length < inDepartment.length && more} />
        </>
      )}
    </Section>
  );
}

/** All of them, or those of one department: each with how many there are. On a phone one line, which slides sideways. */
function Departments({ id, words, departments, total, chosen, onChoose }) {
  const row = useRef(null);
  useInSight(row, chosen ?? '');
  const chip = (department, name, count) => (
    <Chip key={name} on={chosen === department} aria-pressed={chosen === department} data-lit={chosen === department || undefined} count={count} onClick={() => onChoose(department)}>
      {name}
    </Chip>
  );
  return (
    <div ref={row} className="roles-cards-departments no-bar">
      {chip(null, words.all, total)}
      <span className="roles-cards-departments__name t-label" id={id}>{words.departments}</span>
      <div className="roles-cards-departments__all" role="group" aria-labelledby={id}>
        {departments.map(({ name, count }) => chip(name, name, count))}
      </div>
    </div>
  );
}
