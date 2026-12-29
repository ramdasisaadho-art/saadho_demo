import { MoreFoot } from '#sections/parts/list/more/MoreFoot.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { cx } from '#lib/cx.js';
import { DryStroke } from './DryStroke.jsx';
import { RoleIndex } from './RoleIndex.jsx';
import { ToldRole } from './ToldRole.jsx';
import { useDepartments } from './useDepartments.js';
import { useWhichRole } from './useWhichRole.js';
import './margin-roles.css';

/**
 * The open roles, all told, one after another by department, with an index that stays beside them and says where one is. Nothing is opened.
 * Of many roles one department is told at a time, a few of its roles at first (useDepartments.js). Of one, there is no index.
 * words: `roles`;  applyTo(role): its form
 */
export function MarginRoles({ words, roles, applyTo }) {
  const { list, groups, isMany, chosen, told, turns, more } = useDepartments(roles);
  const shown = isMany ? chosen.roles.slice(0, told) : groups.flatMap((group) => group.roles);
  const at = useWhichRole(shown);

  return (
    <Section id="roles" surface="sand" column={false} className="seva-margin-roles">
      <header className="seva-margin-roles__head">
        <p className="seva-margin-roles__eyebrow t-label">{words.eyebrow}</p>
        <h2 className="t-title" id={headingId('roles')}>{words.heading}</h2>
        <p className="seva-margin-roles__intro seva-margin-read">{words.intro}</p>
      </header>
      <div className="seva-margin-roles__columns">
        {roles.length > 1 && <RoleIndex words={words} groups={groups} chosen={isMany ? chosen : null} at={at} all={isMany ? chosen.roles.length : roles.length} turns={turns} />}
        <div className="seva-margin-roles__told">
          <div ref={list} className="seva-margin-roles__list" data-turns={turns || undefined}>
            {groups.map((group, nth) => (
              <section key={group.id} aria-labelledby={group.id} className={cx('seva-margin-group', isMany && group !== chosen && 'is-away')}>
                {nth > 0 && !isMany && <DryStroke nth={nth + 2} className="seva-margin-group__stroke" />}
                <h3 className="seva-margin-group__name t-label" id={group.id}>{group.name}</h3>
                {group.roles.map((role, i) => (
                  <ToldRole key={role.key} role={role} words={words} form={applyTo(role)} isAway={isMany && group === chosen && i >= told} />
                ))}
              </section>
            ))}
          </div>
          {isMany && <MoreFoot words={words} items={shown} first={0} total={chosen.roles.length} older={told < chosen.roles.length && more} />}
        </div>
      </div>
    </Section>
  );
}
