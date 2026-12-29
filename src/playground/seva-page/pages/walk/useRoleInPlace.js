import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';

const boxOf = (el) => el.getBoundingClientRect();
const roleInAddress = () => decodeURIComponent(window.location.hash.slice(1));
/** A name as it is seen: where, how large its letters are, and over how many lines it runs. */
const seen = (el) => {
  const { left, top, height } = boxOf(el);
  const { fontSize, lineHeight } = getComputedStyle(el);
  return { left, top, height, size: parseFloat(fontSize), lines: Math.round(el.offsetHeight / parseFloat(lineHeight)) };
};
/** What makes a name that is `at` one place lie as it does at the `other`; nothing where it breaks into other lines there. */
const wayTo = (at, other) => {
  if (at.lines !== other.lines || prefersReducedMotion()) return null;
  const by = other.size / at.size;
  return `translate(${other.left - at.left}px, ${other.top + other.height / 2 - at.top - (at.height * by) / 2}px) scale(${by})`;
};

/**
 * A role is read in the place of the list, and has an address of its own.
 *
 * Pressed, the list goes by its light, the page stands with the role under the header, and the role comes by its light; only its name is there
 * all along, and goes from its row to its place over the role. Back again, the name goes home into its row, and the list lies as it lay.
 * The address becomes `#guest-welcome`: the browser's Back leads to the list, and whoever opens that address sees the role at once.
 * Reduced motion, or a name that breaks into other lines there: light alone.
 *
 * stage: a ref to what holds both, [data-all] (the list and its head) and [data-one] (the roles). In them: a row [data-role] with its name
 *        [data-name] and its link; the role on show, article[data-on], its name [data-name], its paper [data-sheet], and all else, [data-lit]
 * roles: all of them
 * Returns { role: the key of the one that is read, or was last;  isOpen;  openFrom(event, key): for a row's link;  back();  turnTo(key) }
 */
export function useRoleInPlace(stage, roles) {
  const [{ role, isOpen }, setNow] = useState({ role: roles[0].key, isOpen: false });
  const running = useRef([]);

  const part = (name) => stage.current.querySelector(name);
  const rowOf = (key) => part(`[data-role="${CSS.escape(key)}"]`);
  const play = (el, frames, how) => {
    const one = el.animate(frames, { easing: token('--ease-tone'), ...how });
    running.current.push(one);
    return one;
  };
  /** Another press goes on from what there is: nothing is left halfway. */
  const settle = () => {
    running.current.splice(0).forEach((one) => one.cancel());
    stage.current.querySelectorAll('[data-leaves]').forEach((el) => el.removeAttribute('data-leaves'));
  };
  /** All of the role that comes and goes by light: [what plays it, its pseudo-element]. name: its name too */
  const light = (frames, how, name) => {
    const one = part('article[data-on]');
    const all = [...one.querySelectorAll('[data-lit]'), part('.walk-role-bar'), ...(name ? [one.querySelector('[data-name]')] : [])];
    all.forEach((el) => play(el, frames, how));
    return play(one.querySelector('[data-sheet]'), frames, { ...how, pseudoElement: '::before' });
  };
  /** The page stands with the role under the header. */
  const stand = () => window.scrollBy({ top: boxOf(part('[data-one]')).top - px('--nav-h'), behavior: 'instant' });
  const goTo = (key, isFromList) => {
    settle();
    const all = part('[data-all]');
    const rowName = isFromList && rowOf(key)?.querySelector('[data-name]');
    const from = rowName && seen(rowName);
    const was = boxOf(all).top;
    if (isFromList) all.setAttribute('data-leaves', '');
    flushSync(() => setNow({ role: key, isOpen: true }));
    stand();
    const name = part('article[data-on] [data-name]');
    name.focus({ preventScroll: true });
    if (!isFromList) return;

    const quick = ms('--dur-quick');
    const stays = `translateY(${was - boxOf(all).top}px)`;
    play(all, { opacity: [1, 0], transform: [stays, stays] }, { duration: quick, fill: 'forwards' }).finished.then(() => all.removeAttribute('data-leaves'), () => {});
    const way = from && wayTo(seen(name), from);
    light({ opacity: [0, 1] }, { duration: ms('--dur-slow'), delay: quick, fill: 'backwards' }, !way);
    if (!way) return;
    play(rowName, { visibility: ['hidden', 'hidden'] }, { duration: quick });
    play(name, { transform: [way, 'none'] }, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
  };

  /** y: how far down the page the list was; without it the page is on its way elsewhere, and is left alone */
  const goBack = (y) => {
    settle();
    const one = part('[data-one]');
    const name = part('article[data-on] [data-name]');
    const from = seen(name);
    const was = boxOf(one).top;
    one.setAttribute('data-leaves', '');
    flushSync(() => setNow({ role, isOpen: false }));
    const row = rowOf(role);
    if (y !== undefined) {
      window.scrollTo({ top: y, behavior: 'instant' });
      // Another role than the one that was pressed may have been read last
      if (row && (boxOf(row).top < px('--nav-h') || boxOf(row).bottom > window.innerHeight)) row.scrollIntoView({ block: 'center', behavior: 'instant' });
      (row ?? part('[data-all]')).querySelector('a, button')?.focus({ preventScroll: true });
    }
    const quick = ms('--dur-quick');
    const stays = `translateY(${was - boxOf(one).top}px)`;
    play(part('[data-all]'), { opacity: [0, 1] }, { duration: ms('--dur-slow'), delay: quick, fill: 'backwards' });
    play(one, { transform: [stays, stays] }, { duration: ms('--dur-fold') }).finished.then(settle, () => {});
    const rowName = y === undefined ? null : row?.querySelector('[data-name]');
    const way = rowName && wayTo(from, seen(rowName));
    light({ opacity: [1, 0] }, { duration: quick, fill: 'forwards' }, !way);
    if (!way) return;
    play(name, { transform: ['none', way] }, { duration: ms('--dur-fold'), easing: token('--ease-fold'), fill: 'forwards' });
    play(rowName, { visibility: ['hidden', 'hidden'] }, { duration: ms('--dur-fold') });
  };

  // ---------- The address ----------
  const openFrom = (e, key) => {
    // Another tab, or a window of its own, is the browser's
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    window.history.scrollRestoration = 'manual';
    window.history.replaceState({ ...window.history.state, list: { y: window.scrollY } }, '');
    window.history.pushState({ fromList: true }, '', `#${key}`);
    goTo(key, true);
  };

  const back = () => {
    if (window.history.state?.fromList) return window.history.back();
    // One came by the role's own address: there is no list to go back to in the browser's history
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    goBack(boxOf(stage.current).top + window.scrollY - px('--nav-h'));
    return undefined;
  };

  /** The role before or after: the address is its own, and Back still leads to the list. */
  const turnTo = async (key) => {
    settle();
    window.history.replaceState(window.history.state, '', `#${key}`);
    const goes = light({ opacity: [1, 0] }, { duration: ms('--dur-quick'), fill: 'forwards' }, true);
    try {
      await goes.finished;
    } catch {
      return;
    }
    settle();
    flushSync(() => setNow({ role: key, isOpen: true }));
    light({ opacity: [0, 1] }, { duration: ms('--dur-slow') }, true);
  };

  const follow = useEffectEvent(({ state }) => {
    const key = roleInAddress();
    if (roles.some((one) => one.key === key)) {
      if (!isOpen || key !== role) goTo(key, !isOpen);
    } else if (isOpen) {
      goBack(state?.list?.y);
      window.history.scrollRestoration = 'auto';
    }
  });
  const arrive = useEffectEvent(() => {
    const key = roleInAddress();
    if (roles.some((one) => one.key === key)) goTo(key, false);
  });
  useEffect(() => {
    // (Not while React is still at it: goTo needs the role to be there at once)
    queueMicrotask(arrive);
    const listen = (e) => follow(e);
    window.addEventListener('popstate', listen);
    return () => window.removeEventListener('popstate', listen);
  }, []);

  return { role, isOpen, openFrom, back, turnTo };
}
