import { useRef, useState } from 'react';
import { MoreFoot } from '#sections/parts/list/more/MoreFoot.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { cx } from '#lib/cx.js';
import { useEscape } from '#lib/hooks.js';
import { isByKeys } from '#lib/links.js';
import { comesUp } from '#lib/motion.js';
import { BesideFilter } from './BesideFilter.jsx';
import { BesidePhoto } from './BesidePart.jsx';
import { BesideRole } from './BesideRole.jsx';
import { BesideRow } from './BesideRow.jsx';
import { PHOTOS } from './photo.js';
import { useRoleInPlace } from './useRoleInPlace.js';
import { useRoles } from './useRoles.js';
import './beside-roles.css';

/** How many of a place stand in its list at first, and how many a press adds. */
const FEW = 5;

/**
 * The open roles, by where one is: at the ashram, in one's city, at home. Each place is a part of the page with a photograph of its own; the
 * first has the section's head over it. A role is read in the place of all that, beside its place's photograph (useRoleInPlace.js). One role
 * alone is open from the start, under the head.
 * words: `roles`
 */
export function BesideRoles({ words, roles, applyTo }) {
  const section = useRef(null);
  const lists = useRef(null);
  const { departments, chosen, choose, isTurning, places } = useRoles(roles, lists);
  const { open, read, close } = useRoleInPlace(section, roles.map((role) => role.key));
  const isAlone = roles.length === 1;
  useEscape(open && !isAlone, () => close(true));

  const openRole = isAlone ? roles[0] : roles.find((role) => role.key === open);
  // (the browser's Forward may lead to one that the department leaves out)
  if (open && chosen && openRole.department !== chosen) choose(null);
  const first = openRole?.where ?? places[0].where;
  return (
    <section id="roles" ref={section} className="seva-beside-part seva-beside-roles" aria-label={words.heading} data-beside={first} data-reads={(openRole && !isAlone) || undefined}>
      <BesidePhoto photo={PHOTOS[first]} />
      <div className="seva-beside-part__words">
        <div className="seva-beside-roles__top" hidden={Boolean(openRole) && !isAlone}>
          <SectionHead id="roles" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} className="seva-beside-roles__head" />
          {!isAlone && <BesideFilter words={words.filters} all={roles.length} departments={departments} chosen={chosen} choose={choose} />}
        </div>
        <div className="seva-beside-roles__places" ref={lists} data-turning={isTurning || undefined}>
          {places.map((place) => (
            <Place
              key={`${place.where} ${place.roles[0].department} ${place.roles.length}`}
              {...place}
              words={words}
              isFirst={place.where === first}
              isAlone={isAlone}
              openRole={openRole}
              read={read}
              back={isAlone ? undefined : (e) => close(isByKeys(e))}
              applyTo={applyTo}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/** One place: its name and how many roles it has, the list of them, and each of them whole, of which one or none is seen. */
function Place({ where, roles, words, isFirst, isAlone, openRole, read, back, applyTo }) {
  const list = useRef(null);
  const [count, setCount] = useState(FEW);
  const shown = roles.slice(0, count);
  const moves = useRef({ comes: (rows) => rows.forEach(comesUp) });
  const { older } = useListGrown(list, shown.length, moves);
  const more = () => {
    older();
    setCount(count + FEW);
  };
  const isElsewhere = Boolean(openRole) && openRole.where !== where;

  return (
    <div className={cx('seva-beside-place', isFirst && 'seva-beside-place--first')} data-beside={isFirst ? undefined : where} hidden={isElsewhere}>
      {!isFirst && <BesidePhoto photo={PHOTOS[where]} />}
      <div className="seva-beside-place__words">
        <div hidden={Boolean(openRole)} className="seva-beside-place__list">
          <h3 className="seva-beside-place__name t-title-s">
            {words.where[where]} <span className="seva-beside-place__count t-body">{roles.length}</span>
          </h3>
          <ul ref={list}>
            {shown.map((role) => (
              <BesideRow key={role.key} role={role} words={words} read={read} />
            ))}
          </ul>
          <MoreFoot words={words} items={shown} first={0} total={roles.length} older={shown.length < roles.length ? more : undefined} />
        </div>
        {roles.map((role) => (
          <BesideRole key={role.key} role={role} words={words} isOpen={role === openRole} isAlone={isAlone} back={back} applyTo={applyTo} />
        ))}
      </div>
    </div>
  );
}
