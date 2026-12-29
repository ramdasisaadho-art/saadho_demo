import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useEscape, useMediaQuery } from '#lib/hooks.js';
import { isByKeys } from '#lib/links.js';
import { comesUp, ms, token } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';
import { MoreFoot } from '#sections/parts/list/more/MoreFoot.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { AmongFilter } from './AmongFilter.jsx';
import { AmongRole } from './AmongRole.jsx';
import { photoOf } from './photos.js';
import { useRoleAddress } from './useRoleAddress.js';
import { useRoleGrows } from './useRoleGrows.js';
import { PIECE, wallOf } from './wallOf.js';
import './among-roles.css';

/** The places among the cards, two photographs of each. On the site the content names them */
const PLACES = {
  ashram: [photoOf('ashram-hall', '56% 62%'), photoOf('seva-garden', '50% 30%')],
  city: [photoOf('glimpse-seekers', '56% 30%'), photoOf('garden-satsang', '50% 50%')],
  home: [photoOf('books-by-lamplight', '44% 50%'), photoOf('nav-teachings', '42% 74%')],
};
/** …and what one sees where a card was, once it has grown out of its row */
const INSTEAD = photoOf('seva-meal-row', '50% 60%');

/**
 * The open roles: a wall of cards, and among them photographs of the places where they are done. A card that is pressed grows as wide as the wall. One
 * role alone lies open under the head.
 * words: `roles`
 */
export function AmongRoles({ words, roles, applyTo }) {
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
    // One comes by its address, or goes back to it: it may be further down than the wall goes, or in another department
    if (key && !items.some((role) => role.key === key)) {
      setChosen(null);
      flushSync(() => setShown((now) => ({ ...now, department: null, count: Math.ceil((roles.findIndex((role) => role.key === key) + 1) / PIECE) * PIECE })));
    }
    grows(open, key, { byKeys: byKeys.current });
    byKeys.current = false;
    if (isArriving) wall.current.querySelector(`[data-role="${CSS.escape(key)}"]`).scrollIntoView({ block: 'start', behavior: 'instant' });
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
    <AmongRole
      role={role}
      words={words}
      form={isOpen || role.key === was ? applyTo(role) : undefined}
      isOpen={isOpen}
      alone={isAlone}
      onOpen={() => read(role.key)}
      onClose={(e) => closeBy(isByKeys(e))}
    />
  );
  return (
    <Section id="roles" surface="sand" column={false} className="among-ground">
      <SectionHead id="roles" className="among-roles__head" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} />
      {isAlone ? (
        <div className="among-roles among-roles--one is-open">{draw(roles[0], true)}</div>
      ) : (
        <>
          <AmongFilter words={words.filters} roles={roles} chosen={chosen} choose={choose} />
          <ul className="among-roles" ref={wall}>
            {wallOf(items).map(({ role, photo, key, turn: second, isExtra }, i) => {
              if (photo) {
                return (
                  <li key={key} ref={arrives} className={cx('among-roles__photo', isExtra && 'among-roles__photo--extra')} style={{ order: 2 * i }}>
                    <Photo photo={PLACES[photo][second]} sizes="(min-width: 1000px) 25vw, 50vw" />
                  </li>
                );
              }
              const isOpen = role.key === open;
              // Open, it goes before the first of its row; a photograph takes its place there, so that the others keep theirs
              return [
                <li key={key} data-role={key} className={cx('among-roles__role', isOpen && 'is-open')} style={{ order: isOpen ? 2 * (i - (i % across)) - 1 : 2 * i }}>
                  {draw(role, isOpen)}
                </li>,
                isOpen && across > 1 && (
                  <li key={`${key}-instead`} data-instead="" className="among-roles__photo" style={{ order: 2 * i }}>
                    <Photo photo={INSTEAD} sizes="25vw" />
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
