import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useEscape, useMediaQuery } from '#lib/hooks.js';
import { island } from '#lib/island.jsx';
import { isByKeys } from '#lib/links.js';
import { comesUp, ms, token } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';
import { MoreFoot } from '#sections/parts/list/more/MoreFoot.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/ground-grows.css';
import { formFor } from './formFor.js';
import { OpenRole } from './OpenRole.jsx';
import { closeForm, formIdOf } from './roleForm.js';
import { RolesFilter } from './RolesFilter.jsx';
import { useRoleAddress } from './useRoleAddress.js';
import { useRoleGrows } from './useRoleGrows.js';
import { PIECE, wallOf } from './wallOf.js';
import './roles-wall.css';

/**
 * The open roles: a wall of cards, and among them photographs of the places where they are done. A card that is pressed grows as wide as the wall. One
 * role alone lies open under the head; while there is none, a sentence says so in the place of the opening line, which tells how to choose one.
 * roles:   the open roles in their order, as their files have them (role.js), each with its key
 * words:   their small words (content/site/roles.yaml)
 * places:  { ashram: { name, among: [two photographs], beside }, … }: where they are done
 * instead: the photograph one sees where a card was, once it has grown out of its row
 * form:    the application (formNamed), which is made out for each role (formFor.js)
 */
export function RolesWall({ id, eyebrow, title, titleEm, intro, roles, words, places, instead, form }) {
  const wall = useRef(null);
  // What the filter says at once, and what the wall shows a moment after
  const [chosen, setChosen] = useState(null);
  const [{ department, count, open, was }, setShown] = useState({ department: null, count: PIECE, open: null, was: null });
  const inDepartment = department ? roles.filter((role) => role.department === department) : roles;
  const items = inDepartment.slice(0, count);
  const isAlone = roles.length === 1;

  const isWide = useMediaQuery('(min-width: 1000px)');
  const isTwo = useMediaQuery('(min-width: 701px)');
  const across = isWide ? 4 : isTwo ? 2 : 1;

  // ---------- One opens ----------
  const grows = useRoleGrows(wall, (key) => setShown((now) => ({ ...now, open: key, was: now.open })));
  const byKeys = useRef(false);
  const turn = (key, isArriving) => {
    // Back, while the form lies over the role: it is the form that goes, and the role stays
    if (!key && closeForm(formIdOf(open))) return false;
    // One comes by its address, or goes back to it: it may be further down than the wall goes, or in another department
    if (key && !items.some((role) => role.key === key)) {
      setChosen(null);
      flushSync(() => setShown((now) => ({ ...now, department: null, count: Math.ceil((roles.findIndex((role) => role.key === key) + 1) / PIECE) * PIECE })));
    }
    if (isArriving) {
      arrivesAt(key);
      return;
    }
    grows(open, key, { byKeys: byKeys.current });
    byKeys.current = false;
  };
  /** Whoever comes by its address finds it open, and nothing moves. The browser may still be on its own way to it: so once more, when that is over */
  const arrivesAt = (key) => {
    flushSync(() => setShown((now) => ({ ...now, open: key, was: null })));
    const role = wall.current.querySelector(`[data-role="${CSS.escape(key)}"]`);
    const goes = () => role.scrollIntoView({ block: 'start', behavior: 'instant' });
    goes();
    requestAnimationFrame(() => requestAnimationFrame(goes));
    role.querySelector('[data-name]').focus({ preventScroll: true, focusVisible: false });
  };
  const { read, close } = useRoleAddress(isAlone ? [] : roles.map((role) => role.key), open, turn);
  const closeBy = (isKeys) => {
    byKeys.current = isKeys;
    close();
  };
  useEscape(open && !isAlone, () => document.querySelector('[popover]:popover-open') || closeBy(true));

  // ---------- The wall is another, or longer ----------
  const next = useRef(null);
  const isGoing = useRef(false);
  const choose = async (name) => {
    setChosen(name);
    next.current = name;
    if (isGoing.current || name === department) return;
    isGoing.current = true;
    if (open) window.history.replaceState(null, '', window.location.pathname + window.location.search);
    const el = wall.current;
    const easing = token('--ease-tone');
    const goes = el.animate({ opacity: 0 }, { duration: ms('--dur-quick'), easing, fill: 'forwards' });
    await goes.finished;
    unfold(el, () => flushSync(() => setShown({ department: next.current, count: PIECE, open: null, was: null })));
    goes.cancel();
    el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing });
    isGoing.current = false;
  };
  const moves = useRef({ comes: (cards) => cards.forEach((card) => comesUp(card)) });
  const { older } = useListGrown(wall, items.length, moves);
  const more = () => {
    older();
    unfold(wall.current, () => flushSync(() => setShown((now) => ({ ...now, count: now.count + PIECE }))));
  };

  // (The one that closes keeps its button until it is a card again)
  const draw = (role, isOpen) => (
    <OpenRole
      role={role}
      words={words}
      place={places[role.where]}
      form={isOpen || role.key === was ? formFor(form, role) : undefined}
      isOpen={isOpen}
      alone={isAlone}
      onOpen={() => read(role.key)}
      onClose={(e) => closeBy(isByKeys(e))}
    />
  );
  return (
    <Section id={id} surface="sand" column={false} className="ground-grows">
      <SectionHead id={id} className="roles-wall__head" eyebrow={eyebrow} title={title} titleEm={titleEm} intro={roles.length ? intro : words.list.none} />
      {roles.length === 0 ? null : isAlone ? (
        <div className="roles-wall roles-wall--one is-open">{draw(roles[0], true)}</div>
      ) : (
        <>
          <RolesFilter words={words.filters} roles={roles} chosen={chosen} choose={choose} />
          <ul className="roles-wall" ref={wall}>
            {wallOf(items).map(({ role, photo, key, turn: second, isExtra }, i) => {
              if (photo) {
                return (
                  <li key={key} ref={arrives} className={cx('roles-wall__photo', isExtra && 'roles-wall__photo--extra')} style={{ order: 2 * i }}>
                    <Photo photo={places[photo].among[second]} sizes="(min-width: 1000px) 32vw, (min-width: 701px) 50vw, 100vw" />
                  </li>
                );
              }
              const isOpen = role.key === open;
              // Open, it goes before the first of its row; a photograph takes its place there, so that the others keep theirs
              return [
                <li key={key} data-role={key} className={cx('roles-wall__role', isOpen && 'is-open')} style={{ order: isOpen ? 2 * (i - (i % across)) - 1 : 2 * i }}>
                  {draw(role, isOpen)}
                </li>,
                isOpen && across > 1 && (
                  <li key={`${key}-instead`} data-instead="" className="roles-wall__photo" style={{ order: 2 * i }}>
                    <Photo photo={instead} sizes="40vw" />
                  </li>
                ),
              ];
            })}
          </ul>
          <MoreFoot words={words} items={items} first={0} total={inDepartment.length} older={items.length < inDepartment.length && more} />
        </>
      )}
    </Section>
  );
}

export default island(RolesWall);
