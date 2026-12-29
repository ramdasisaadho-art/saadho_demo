import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { RoleTag } from './RoleTag.jsx';
import './role-list.css';

/** A department of more roles than this shows the first few, and the way to all of them. */
const MANY = 3;
const FIRST = 2;

/**
 * The open roles, to be read down like a page: Tan at the left, Man at the right, each by department.
 * ways: [{ title, gloss, departments: [{ name, roles }] }]
 * only: the one department on show, all its roles in both columns; or null
 * open(event, role): a row was pressed;  choose(name): all of a department
 */
export function RoleList({ words, ways, only, open, choose }) {
  const seen = ways
    .map((way) => ({ ...way, departments: way.departments.filter(({ name }) => !only || name === only) }))
    .filter(({ departments }) => departments.length);
  return (
    <div className="walk-role-list" data-single={seen.length === 1 || undefined}>
      {seen.map(({ title, gloss, departments }) => (
        <section key={title} aria-labelledby={`way-${title}`}>
          <h3 className="t-title-s" id={`way-${title}`}>{title}</h3>
          <p className="walk-role-list__gloss t-highlight">{gloss}</p>
          {departments.map(({ name, roles }) => {
            const holds = !only && roles.length > MANY;
            return (
              <div key={name} className="walk-role-list__department">
                <h4 className="walk-role-list__name t-label">{name}</h4>
                <ul className="walk-role-list__roles">
                  {(holds ? roles.slice(0, FIRST) : roles).map((role) => <Row key={role.key} role={role} words={words} open={open} />)}
                </ul>
                {holds && <MoreLink className="walk-role-list__all" label={`${say(words.list.department, { department: name })} · ${roles.length}`} onClick={() => choose(name)} />}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}

/** One role: all of it can be pressed, for its link lies over it. The town alone stands here; the whole place is said where the role is read. */
function Row({ role, words, open }) {
  const { key, title, line, time, where, place, stipend } = role;
  return (
    <li className="walk-role-row" data-role={key}>
      <h5 className="t-heading" id={`row-${key}`} data-name>{title}</h5>
      <p className="walk-role-row__line t-body">{line}</p>
      <p className="walk-role-row__facts t-body-s">
        <span>{time}</span> <span>{words.where[where]} · {place.split(',')[0]}</span>
      </p>
      <div className="walk-role-row__foot">
        <a className={cx('walk-role-row__way', 't-meta', 't-strong')} href={`#${key}`} aria-describedby={`row-${key}`} onClick={(e) => open(e, key)}>
          {words.card.button} <ArrowIcon className="icon-arrow--sm" />
        </a>
        <RoleTag stipend={stipend} words={words.card} />
      </div>
    </li>
  );
}
