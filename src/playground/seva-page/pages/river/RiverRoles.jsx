import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useOpenRows } from '#components/rows/useOpenRows.js';
import { cx } from '#lib/cx.js';
import { ms, px, token } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';
import { TimeHead } from '#sections/parts/list/more/TimeHead.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { RiverFilter } from './RiverFilter.jsx';
import { RiverRole } from './RiverRole.jsx';
import './river-roles.css';

/** A department of more roles than this shows the first few, and unfolds the others. */
const MANY = 4;
const FIRST = 3;
/** The room for the filter over the list, where the page is taken back to the list's beginning, in px. */
const OVER = 120;

/** The roles by department, in the order the departments come: [{ name, roles }] */
const byDepartment = (roles) => [...Map.groupBy(roles, (role) => role.department)].map(([name, all]) => ({ name, roles: all }));

/**
 * The open roles: a quiet list by department, whose lines open where they stand (RiverRole). One alone is open from the start,
 * without a department over it and without a filter.
 * words: `roles`;  roles, applyTo: as the page is given them
 */
export function RiverRoles({ words, roles, applyTo }) {
  const list = useRef(null);
  const groups = useMemo(() => byDepartment(roles), [roles]);
  // (a row's name in the browser's history is its `id`)
  const rows = useMemo(() => roles.map(({ key }) => ({ id: key })), [roles]);
  const { open: turned, turn } = useOpenRows(rows);
  // What the filter says at once, and what the list shows a moment after
  const [chosen, setChosen] = useState(null);
  const [shown, setShown] = useState(null);
  const next = useRef(null);
  const isGoing = useRef(false);

  const isAlone = roles.length === 1;
  const row = (role) => (
    <RiverRole key={role.key} {...{ role, words, applyTo }} alone={isAlone} isOpen={turned.has(role.key) !== isAlone} turn={() => turn(role.key)} />
  );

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
    unfold(el, () => flushSync(() => setShown(next.current)), { top: () => px('--nav-h') + OVER });
    goes.cancel();
    el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing });
    isGoing.current = false;
  };

  return (
    <Section id="roles" column={false} className="seva-river-roles">
      <SectionHead id="roles" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} align="center" mark={<TitleMark className="seva-river-mark" name="rule-m" />} className={cx(!isAlone && 'seva-river-roles__head')} />
      {!isAlone && <RiverFilter words={words.filters} departments={groups.map(({ name, roles: { length: count } }) => ({ name, count }))} count={roles.length} chosen={chosen} choose={choose} />}
      <div className="seva-river-roles__list" ref={list}>
        {isAlone
          ? <ul>{roles.map(row)}</ul>
          : groups.filter(({ name }) => !shown || name === shown).map((group) => <Department key={group.name} {...group} {...{ words, row }} whole={Boolean(shown)} />)}
      </div>
    </Section>
  );
}

/** A department: its name with the brush's line, and its roles. whole: all of them at once, for it was asked for by name */
function Department({ name, roles, words, row, whole }) {
  const others = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const holds = !whole && roles.length > MANY;
  const turn = () => unfold(others.current, () => flushSync(() => setOpen(!isOpen)), { top: () => px('--nav-h') + OVER });
  const id = `department-${name.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <section className={cx('seva-river-department', isOpen && 'is-open')} aria-labelledby={id}>
      <TimeHead as="h3" name={name} id={id} />
      <ul>{(holds ? roles.slice(0, FIRST) : roles).map(row)}</ul>
      {holds && (
        <>
          <div className="seva-river-department__others" id={`${id}-others`} ref={others}>
            <ul>{roles.slice(FIRST).map(row)}</ul>
          </div>
          <button type="button" className="seva-river-department__turn t-meta" aria-expanded={isOpen} aria-controls={`${id}-others`} onClick={turn}>
            <span className="t-strong">{words.list.department.replace('{department}', name)}</span> {roles.length}
            <PenIcon name="down" />
          </button>
        </>
      )}
    </section>
  );
}
