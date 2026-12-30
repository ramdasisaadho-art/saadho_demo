import { useId, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useEscape } from '#lib/hooks.js';
import { isByKeys } from '#lib/links.js';
import { comesUp } from '#lib/motion.js';
import { closeForm, formIdOf } from '#sections/Roles/roleForm.js';
import { useRoleAddress } from '#sections/Roles/useRoleAddress.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/ground-grows.css';
import { MoreFoot } from '#sections/parts/list/more/MoreFoot.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { LeafCard } from './LeafCard.jsx';
import { LeafFilter } from './LeafFilter.jsx';
import { LeafPaper } from './LeafPaper.jsx';
import { useColumnsInSight } from './useColumnsInSight.js';
import { useLeafInPlace } from './useLeafInPlace.js';
import { useLeafTurns } from './useLeafTurns.js';
import { useListTurns } from './useListTurns.js';
import './roles-leaf.css';

/** What a card that was put in does: it comes up by its light. */
const MOVES = { current: { comes: (cards) => cards.forEach(comesUp) } };

/**
 * The open roles: a list of cards, and beside it a leaf of paper with the chosen role, its requirements and Apply (LeafPaper). Either may be the longer:
 * the page goes by that one, and the other stays in sight (useColumnsInSight). Where there is
 * no room for both the leaf takes the list's place and gives it back (useLeafInPlace). One role alone needs no list: the head stands beside its
 * leaf. While there is none, the head says so in place of its line, which speaks of the roles under it.
 * Without an address of a role the first of the list lies on the leaf; one that is pressed has its own (useRoleAddress).
 * Given what every design of the roles is (src/sections/Roles/roles.js, `read`): roles, words, places and form as RolesWall has them.
 */
export function RolesLeaf({ id, eyebrow, title, titleEm, intro, roles, words, places, form }) {
  const isAlone = roles.length === 1;
  const leafId = `${useId()}-leaf`;
  const [leaf, side, list] = [useRef(null), useRef(null), useRef(null)];
  const columns = useColumnsInSight(side, leaf);
  // Whose address it is, if any: on a phone that one is open
  const [open, setOpen] = useState(null);
  // On a phone: one has been at a role, and its card is marked
  const [hasBeen, setBeen] = useState(false);

  const { chosen, wanted, department, count, choose: narrow, more: longer, reach } = useListTurns(list);
  const these = department ? roles.filter((role) => role.department === department) : roles;
  const shown = these.slice(0, count);
  const { older } = useListGrown(list, shown.length, MOVES);

  // ---------- One is read ----------
  const inPlace = useLeafInPlace({ side, leaf, columns });
  const turned = useLeafTurns(roles.length, { leaf, side, columns, isBeside: inPlace.isBeside });
  const askFirst = () => turned.ask(roles.findIndex((role) => !wanted.current || role.department === wanted.current));
  const byKeys = useRef(false);
  const turn = (key, isArriving) => {
    // Back, while the form lies over the role: it is the form that goes, and the role stays
    if (!key && closeForm(formIdOf(open))) return false;
    const isKeys = byKeys.current;
    byKeys.current = false;
    if (!key) {
      inPlace.close(() => {
        setOpen(null);
        if (inPlace.isBeside()) askFirst();
      }, isKeys);
      return;
    }
    const i = roles.findIndex((role) => role.key === key);
    const show = () => {
      setOpen(key);
      setBeen(true);
      // (While the list has its place there is nothing to turn)
      if (inPlace.isShown()) turned.ask(i);
      else turned.lay(i);
    };
    // One comes by its address, or goes back to it: it may be further down than the list goes, or in another department
    if (!shown.some((role) => role.key === key)) reach(i);
    if (isArriving) inPlace.arrive(key, show);
    else inPlace.open(key, show, isKeys);
  };
  const { read, close } = useRoleAddress(isAlone ? [] : roles.map((role) => role.key), open, turn);
  /** A press, or a key, has asked for it: done() */
  const asked = (isKeys, done) => {
    byKeys.current = isKeys;
    done();
  };
  useEscape(open, () => inPlace.isBeside() || document.querySelector('[popover]:popover-open') || asked(true, close));

  // ---------- The list is another, or longer ----------
  const choose = (name) => {
    narrow(name);
    // The leaf shows one of those in the list
    if (!name || roles[turned.at].department === name) return;
    setBeen(false);
    if (open) close();
    else askFirst();
  };
  const more = () => {
    older();
    longer();
  };

  const isNone = roles.length === 0;
  const head = <SectionHead id={id} className="roles-leaf__head" eyebrow={eyebrow} title={title} titleEm={titleEm} intro={isNone ? words.list.none : intro} />;
  return (
    <Section id={id} surface="sand" column={false} className="ground-grows">
      {!isAlone && head}
      {!isNone && (
        <div className={cx('roles-leaf', isAlone && 'roles-leaf--one')} data-open={isAlone || Boolean(open) || undefined} data-been={hasBeen || undefined}>
          <div className="roles-leaf__column">
            <div className="roles-leaf__above" />
            {isAlone ? <div ref={side}>{head}</div> : (
              <div className="roles-leaf__side" ref={side}>
                <LeafFilter words={words.filters} roles={roles} value={chosen} choose={choose} />
                <div ref={list}>
                  <ul className="roles-leaf__list">
                    {shown.map((role) => (
                      <li key={role.key}>
                        <LeafCard role={role} place={places[role.where]} words={words.card} isOn={role === roles[turned.at]} leaf={leafId} onRead={(e) => asked(isByKeys(e), () => read(role.key))} />
                      </li>
                    ))}
                  </ul>
                  <MoreFoot words={words} items={shown} first={0} total={these.length} older={shown.length < these.length && more} />
                </div>
              </div>
            )}
          </div>
          <div className="roles-leaf__column">
            <div className="roles-leaf__above" />
            <LeafPaper
              ref={leaf}
              id={leafId}
              roles={roles}
              turned={turned}
              words={words}
              places={places}
              form={form}
              back={isAlone ? undefined : { label: chosen ?? words.filters.all, onClick: (e) => asked(isByKeys(e), close) }}
            />
          </div>
        </div>
      )}
    </Section>
  );
}
