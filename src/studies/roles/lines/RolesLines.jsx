import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useOpenRows } from '#components/rows/useOpenRows.js';
import { cx } from '#lib/cx.js';
import { useEscape } from '#lib/hooks.js';
import { ms, token } from '#lib/motion.js';
import { say } from '#lib/talks/tell.js';
import { unfold } from '#lib/unfold.js';
import { formFor } from '#sections/Roles/formFor.js';
import { closeForm, formIdOf } from '#sections/Roles/roleForm.js';
import { useRoleAddress } from '#sections/Roles/useRoleAddress.js';
import { TimeHead } from '#sections/parts/list/more/TimeHead.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { LinesFilter } from './LinesFilter.jsx';
import { comesBack, STAYS } from './comesBack.js';
import { arrivesAt, isInSight, lineTurns } from './lineTurns.js';
import { RoleLine } from './RoleLine.jsx';
import './roles-lines.css';

/** A department of more roles than this shows the first few, and unfolds the others. */
const MANY = 4;
const FIRST = 3;
/** How far under the header a list begins that is folded or changed while its beginning is out of sight, in px. */
const OVER = 120;

/** The roles by department, in the order the departments come: [{ name, roles }] */
const byDepartment = (roles) => [...Map.groupBy(roles, (role) => role.department)].map(([name, all]) => ({ name, roles: all }));
const plus = (set, one) => new Set(set).add(one);
const less = (set, one) => new Set([...set].filter((other) => other !== one));

/**
 * The open roles: a quiet list by department, whose lines open where they stand (RoleLine), as many as one likes. The one opened last has the
 * page's address. One role alone is open from the start, without a department over it and without a filter; while there is none, a sentence says so in
 * the place of the opening line.
 * Given what every design of the roles is (src/sections/Roles/roles.js, `read`): roles, words, places and form as RolesWall has them.
 */
export function RolesLines({ id, eyebrow, title, titleEm, intro, roles, words, places, form }) {
  const list = useRef(null);
  const groups = useMemo(() => byDepartment(roles), [roles]);
  const isAlone = roles.length === 1;
  // What the filter says at once, and what the list shows a moment after
  const [chosen, setChosen] = useState(null);
  const [shown, setShown] = useState(null);
  // The departments that show all their roles
  const [whole, setWhole] = useState(() => new Set());

  // ---------- Which lines are open ----------
  // (a row's name in the browser's history is its `id`)
  const { open: turned, turn } = useOpenRows(useMemo(() => roles.map(({ key }) => ({ id: key })), [roles]));
  // Whose address the page has
  const [addressed, setAddressed] = useState(null);
  const lineOf = (key) => list.current.querySelector(`[data-role="${CSS.escape(key)}"]`);

  const comes = (key, isArriving) => {
    // It may be in another department than the one on show, or among those a long one doesn't show
    if (!lineOf(key)?.checkVisibility()) {
      const { name } = groups.find((group) => group.roles.some((role) => role.key === key));
      setChosen(null);
      flushSync(() => setShown(null));
      flushSync(() => setWhole((was) => plus(was, name)));
    }
    const line = lineOf(key);
    const opens = () =>
      flushSync(() => {
        setAddressed(key);
        if (!turned.has(key)) turn(key);
      });
    if (isArriving || !isInSight(line)) arrivesAt(line, opens);
    else lineTurns(line, opens);
  };
  const goes = (key) => {
    const line = lineOf(key);
    const folds = () =>
      flushSync(() => {
        if (key === addressed) setAddressed(null);
        if (turned.has(key)) turn(key);
      });
    if (line && turned.has(key)) lineTurns(line, folds);
    else folds();
  };
  const { read, close } = useRoleAddress(isAlone ? [] : roles.map((role) => role.key), addressed, (key, isArriving) => {
    // Back, while the form lies over a role, any of those that are open: it is the form that goes, and they stay
    if (!key && [...turned].some((one) => closeForm(formIdOf(one)))) return false;
    return key ? comes(key, isArriving) : goes(addressed);
  });

  const press = (key) => {
    if (isAlone) lineTurns(lineOf(key), () => flushSync(() => turn(key)));
    else if (!turned.has(key)) read(key);
    else if (key === addressed) close();
    else goes(key);
  };
  // The one the keyboard is in, or else the one that was opened last. What lies over it (its form) has the key for itself
  useEscape(turned.size > 0 && !isAlone, () => {
    const { activeElement: at } = document;
    if (document.querySelector('[popover]:popover-open') || (at !== document.body && !list.current.contains(at))) return;
    const key = at.closest('[data-role]')?.dataset.role;
    if (turned.has(key)) press(key);
    else if (addressed) close();
  });

  // ---------- A department ----------
  const next = useRef(null);
  const isGoing = useRef(false);
  // The list goes by light, and the one that was chosen comes; what is under it glides to where that ends
  const choose = async (name) => {
    setChosen(name);
    next.current = name;
    if (isGoing.current || name === shown) return;
    isGoing.current = true;
    const el = list.current;
    const easing = token('--ease-tone');
    const dims = el.animate({ opacity: 0 }, { duration: ms('--dur-quick'), easing, fill: 'forwards' });
    await dims.finished;
    // The list is another, and the page no role's any more
    if (addressed) window.history.replaceState({ ...window.history.state, fromRoles: undefined }, '', window.location.pathname + window.location.search);
    comesBack(el, OVER, () =>
      unfold(
        el,
        () =>
          flushSync(() => {
            setShown(next.current);
            setAddressed(null);
          }),
        STAYS,
      ),
    );
    dims.cancel();
    el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing });
    isGoing.current = false;
  };
  const turnDepartment = (name, others) =>
    comesBack(others, OVER, () => unfold(others, () => flushSync(() => setWhole((was) => (was.has(name) ? less(was, name) : plus(was, name)))), STAYS));

  const line = (role) => (
    <RoleLine
      key={role.key}
      role={role}
      words={words}
      place={places[role.where]}
      form={formFor(form, role)}
      alone={isAlone}
      isOpen={turned.has(role.key) !== isAlone}
      turn={() => press(role.key)}
    />
  );
  return (
    <Section id={id} column={false} className="roles-lines">
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={roles.length ? intro : words.list.none} align="center" mark={<TitleMark className="roles-lines__mark" name="rule-m" />} className={cx(roles.length > 1 && 'roles-lines__head')} />
      {roles.length > 1 && <LinesFilter words={words.filters} roles={roles} departments={groups} chosen={chosen} choose={choose} />}
      <div className="roles-lines__list" ref={list}>
        {isAlone
          ? <ul>{roles.map(line)}</ul>
          : groups.filter(({ name }) => !shown || name === shown).map((group) => (
              <Department key={group.name} {...group} id={`${id}-${groups.indexOf(group)}`} words={words} line={line} holds={!shown && group.roles.length > MANY} isWhole={whole.has(group.name)} turn={(others) => turnDepartment(group.name, others)} />
            ))}
      </div>
    </Section>
  );
}

/**
 * A department: its name with the brush's line, and its roles.
 * holds: it shows only the first few, and unfolds the others: isWhole, turn(their element). Not one that was asked for by its name
 */
function Department({ id, name, roles, words, line, holds, isWhole, turn }) {
  const others = useRef(null);
  return (
    <section className={cx('roles-lines-department', isWhole && 'is-open')} aria-labelledby={id}>
      <TimeHead as="h3" name={name} id={id} />
      <ul className="roles-lines-department__first">{(holds ? roles.slice(0, FIRST) : roles).map(line)}</ul>
      {holds && (
        <>
          <div className="roles-lines-department__others" id={`${id}-others`} ref={others}>
            <ul>{roles.slice(FIRST).map(line)}</ul>
          </div>
          <button type="button" className="roles-lines-department__turn t-meta" aria-expanded={isWhole} aria-controls={`${id}-others`} onClick={() => turn(others.current)}>
            <span className="t-strong">{say(words.list.department, { department: name })}</span> {roles.length}
            <PenIcon name="down" />
          </button>
        </>
      )}
    </section>
  );
}
