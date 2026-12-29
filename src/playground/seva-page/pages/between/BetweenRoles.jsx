import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { allThere } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { useEscape } from '#lib/hooks.js';
import { comesUp, ms, onceDone, token } from '#lib/motion.js';
import '#sections/parts/section.css';
import { MoreFoot } from '#sections/parts/list/more/MoreFoot.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { BetweenFilter } from './BetweenFilter.jsx';
import { BetweenRole } from './BetweenRole.jsx';
import { halves } from './divide.js';
import { fetchNear } from './fetchNear.js';
import { part } from './part.js';
import { photoOf } from './photos.js';
import { useOpenRole } from './useOpenRole.js';
import { useParted } from './useParted.js';
import './between-roles.css';

const HALL = photoOf('ashram-hall', '56% 62%');
/** How many roles stand in the list at first, and how many a press adds. */
const FEW = 9;

/**
 * The open roles. The heading has the ashram's hall in its line. Under it a list of large names, whose lines part as one is pressed: the role opens
 * between them, and the one that was open closes. One role alone stands open.
 * words: `roles`
 */
export function BetweenRoles({ words, roles, applyTo }) {
  const section = useRef(null);
  const head = useRef(null);
  const list = useRef(null);
  const [chosen, setChosen] = useState(null);
  const [count, setCount] = useState(FEW);
  useParted(head, { across: () => true, from: 'first' });

  const lineOf = (key) => list.current.querySelector(`[data-role="${CSS.escape(key)}"]`);
  const { open, press, close } = useOpenRole(
    roles.map((role) => role.key),
    (show, { from, to, isByKeys, isBack }) => {
      // The browser's Forward may lead to one that isn't in the list just now
      if (to && !lineOf(to)) flushSync(() => showRole(to));
      const line = lineOf(to ?? from);
      part(section.current, () => flushSync(show), { pressed: line?.querySelector('[data-glides]'), opened: () => to && lineOf(to) });
      if (!to && (isByKeys || isBack)) line?.querySelector('button').focus({ preventScroll: true, focusVisible: Boolean(isByKeys) });
    },
    (key) => {
      flushSync(() => showRole(key));
      window.scrollTo({ top: lineOf(key).getBoundingClientRect().top + window.scrollY - headRoom(section.current), behavior: 'instant' });
      allThere();
    },
  );
  const showRole = (key) => {
    setChosen(null);
    setCount(Math.max(count, roles.findIndex((role) => role.key === key) + 1));
  };

  const isAlone = roles.length === 1;
  useEscape(open && !isAlone, () => close(true));

  const of = (name) => (name ? roles.filter(({ department }) => department === name) : roles);
  const departments = [...new Set(roles.map(({ department }) => department))].map((name) => ({ name, count: of(name).length }));
  const inList = of(chosen);
  const shown = inList.slice(0, count);

  useEffect(() => fetchNear(section.current), [shown.length, chosen]);

  // Those that go do so by their light, where they stand; then those that stay come together
  const turns = useRef(null);
  const choose = (name) => {
    turns.current?.();
    if (name === chosen) return;
    const stays = new Set(of(name).slice(0, FEW).map(({ key }) => key));
    if (open && !stays.has(open)) close();
    const goes = [...list.current.children].filter((line) => !stays.has(line.dataset.role));
    const fades = goes.map((line) => line.animate({ opacity: 0 }, { duration: ms('--dur-quick'), easing: token('--ease-tone'), fill: 'forwards' }));
    turns.current = onceDone(Promise.allSettled(fades.map(({ finished }) => finished)), () => {
      part(section.current, () => flushSync(() => { setChosen(name); setCount(FEW); }));
      fades.forEach((one) => one.cancel());
    });
  };

  const moves = useRef({ comes: (lines) => lines.forEach(comesUp) });
  const { older } = useListGrown(list, shown.length, moves);
  const more = () => {
    older();
    setCount(count + FEW);
  };

  const [first, second] = halves(words.heading, 2);
  return (
    <section id="roles" ref={section} className="seva-between-roles program-section" aria-labelledby="roles-title">
      <span className="seva-between-ground" data-ground="" />
      <div className="container">
        <header ref={head} className="seva-between-roles__head" data-glides="">
          <p className="seva-between-roles__eyebrow t-label">{words.eyebrow}</p>
          <h2 className="seva-between-roles__title t-display" id="roles-title">
            <span data-half="first">{first}</span>{' '}
            <span className="seva-between-roles__photo" data-opens=""><Photo photo={{ ...HALL, alt: '' }} /></span>{' '}
            <span data-half="second">{second}</span>
          </h2>
          <p className="seva-between-roles__intro t-lede">{words.intro}</p>
          {!isAlone && <BetweenFilter words={words.filters} all={roles.length} departments={departments} chosen={chosen} choose={choose} />}
        </header>
        <ul ref={list} className="seva-between-roles__list">
          {shown.map((role) => (
            <BetweenRole key={role.key} role={role} words={words} isOpen={isAlone || open === role.key} press={isAlone ? undefined : () => press(role.key)} applyTo={applyTo} />
          ))}
        </ul>
        {!isAlone && (
          <div className="seva-between-roles__foot" data-glides="">
            <MoreFoot words={words} items={shown} first={0} total={inList.length} older={shown.length < inList.length ? more : undefined} />
          </div>
        )}
      </div>
    </section>
  );
}

/** How far under the window's top a role lies that one comes to by its address. */
const headRoom = (section) => parseFloat(getComputedStyle(section).scrollMarginTop) + 20;
