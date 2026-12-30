import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { over, under } from '#lib/around.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { bringIn, glide, howItGoes } from '#lib/glide.js';

const LASTS = '--widen';
const boxOf = (el) => el.getBoundingClientRect();
const radius = (el) => getComputedStyle(el).borderRadius;
/** What cuts a box (as it is laid) to another that lies within it. */
const cutTo = (box, other, round) =>
  `inset(${other.top - box.top}px ${box.right - other.right}px ${box.bottom - other.bottom}px ${other.left - box.left}px round ${round})`;

/** How light it is at this moment; nothing where it isn't drawn. */
const lightOf = (el) => (el.checkVisibility({ visibilityProperty: true }) ? Number(getComputedStyle(el).opacity) : 0);

/** What one sees of a sheet that is cut: its box, less the cut. */
function seenOf(sheet) {
  const { top, right, bottom, left } = boxOf(sheet);
  const cut = getComputedStyle(sheet).clipPath.match(/^inset\((.+?)(?: round .+)?\)$/)?.[1].split(' ').map(parseFloat) ?? [0];
  const [t, r = t, b = t, l = r] = cut;
  return { top: top + t, right: right - r, bottom: bottom - b, left: left + l };
}

/** Where the sheet's name is and how large: { left, top, scale }, of what it is once the sheet is open. */
const nameSeen = (name) => ({ left: boxOf(name).left, top: boxOf(name).top, scale: boxOf(name).width / name.offsetWidth });
/** …and where it would lie just over the name on the card. */
const nameOn = (name, title) => {
  const size = (el) => parseFloat(getComputedStyle(el).fontSize);
  return { left: boxOf(title).left, top: boxOf(title).top, scale: size(title) / size(name) };
};
/** Takes the name there from where it is laid. */
const takenTo = (laid, { left, top, scale }) => `translate(${left - laid.left}px, ${top - laid.top}px) scale(${scale})`;

/** What is in a sheet beside the name. */
const partsOf = (sheet) => [...sheet.querySelectorAll('[data-part]')];

/** All of a role that moves, and how it is seen now: whatever comes next goes on from there. */
function look(field) {
  const card = field.querySelector('[data-card]');
  const sheet = field.querySelector('[data-sheet]');
  const name = sheet.querySelector('[data-name]');
  const parts = partsOf(sheet);
  // Either it is a card, or there is a sheet to be seen, whole or on its way
  const isCard = !sheet.checkVisibility();
  return {
    card,
    sheet,
    name,
    title: card.querySelector('[data-title]'),
    was: {
      card: boxOf(card),
      cardLight: lightOf(card),
      sheet: isCard ? boxOf(card) : seenOf(sheet),
      laid: boxOf(sheet),
      round: isCard ? 'var(--r-md)' : radius(sheet),
      name: isCard ? nameOn(name, card.querySelector('[data-title]')) : nameSeen(name),
      nameLight: lightOf(name),
      nameEnds: boxOf(name).bottom,
      parts: new Map(parts.map((part) => [part, { light: lightOf(part), top: boxOf(part).top }])),
    },
  };
}

/**
 * A card of the wall grows into its role's sheet, and the sheet goes back into the card. The sheet lies as it will lie, and is cut to the card: it
 * opens from there to its edges, and the role's name goes along, from where it stood on the card; the other words come and go by light. The rest of the
 * row, and all under it, makes room. A press in the midst of it turns it round from where it is; one that is on its way back meanwhile goes on.
 *
 * list: a ref to the wall. Its fields are <li>; one with a role has data-role, its card data-card, the name on it data-title; its sheet data-sheet, the name
 *       there data-name, and what else is in it data-part;
 *       and the photograph that takes the place of an open one in its row has data-instead
 * change(key or null): sets the state
 * Returns turn(from, to, { byKeys }): keys, or null. data-folds is on a field as long as its sheet is on the way back (roles-wall.css)
 */
export function useRoleGrows(list, change) {
  // Of each field, what is under way in it
  const running = useRef(new Map());
  const fieldOf = (key) => key && list.current.querySelector(`[data-role="${CSS.escape(key)}"]`);
  const play = (field, el, frames, how) => {
    const one = el.animate(frames, how);
    running.current.get(field).push(one);
    return one;
  };
  /** Ends what is under way in it, and lets both lie again as they are laid. */
  const settle = (field) => {
    running.current.get(field)?.forEach((one) => one.cancel());
    running.current.set(field, []);
    field.removeAttribute('data-folds');
    field.querySelector('[data-card]')?.removeAttribute('style');
    field.querySelector('[data-sheet]').removeAttribute('style');
  };

  return (from, to, { byKeys = false } = {}) => {
    const opens = fieldOf(to);
    const closes = fieldOf(from);
    const opening = opens && look(opens);
    const closing = closes && look(closes);
    const things = [...list.current.children, ...under(list.current), ...over(list.current)].filter((el) => el !== opens && el !== closes && !('instead' in el.dataset));
    const instead = () => (opens ? [...list.current.querySelectorAll('[data-instead]')].map((el) => [el, opening.was.card]) : []);
    const turn = () => {
      [opens, closes].forEach((field) => field && settle(field));
      flushSync(() => change(to));
    };
    glide(things, turn, { keeps: opens ?? closes, comes: instead, lasts: LASTS });

    if (opens) opening.name.focus({ preventScroll: true });
    else closing?.card.focus({ preventScroll: true, focusVisible: byKeys });

    const how = howItGoes(LASTS);
    const tone = { easing: token('--ease-tone'), fill: 'backwards' };
    if (prefersReducedMotion()) {
      if (opens) play(opens, opening.sheet, { opacity: [0, 1] }, { ...tone, duration: ms('--dur-slow') });
      if (closes) play(closes, closing.card, { opacity: [0, 1] }, { ...tone, duration: ms('--dur-slow') });
    } else {
      if (opens) grows(opens, opening, { how, tone });
      if (closes) folds(closes, closing, { how, tone });
    }
    if (opens) bringIn(opens);
  };

  function grows(field, { card, sheet, name, was }, { how, tone }) {
    play(field, sheet, { clipPath: [cutTo(boxOf(sheet), was.sheet, was.round), `inset(0px round ${radius(sheet)})`] }, how);
    // (Its foot is new)
    partsOf(sheet).forEach((part) => play(field, part, { opacity: [was.parts.get(part)?.light ?? 0, 1] }, { ...tone, duration: ms('--dur-slow'), delay: how.duration * 0.2 }));
    play(field, name, { transform: [takenTo(boxOf(name), was.name), 'none'] }, how);
    play(field, name, { opacity: [was.nameLight, 1] }, { ...tone, duration: ms('--dur-quick') });
    // The card's own words, where they were
    const { left, top } = boxOf(field);
    Object.assign(card.style, { left: `${was.card.left - left}px`, top: `${was.card.top - top}px`, width: `${was.card.width}px`, height: `${was.card.height}px` });
    play(field, card, { opacity: [was.cardLight, 0], visibility: ['visible', 'visible'] }, { ...tone, duration: ms('--dur-quick') });
  }

  function folds(field, { card, sheet, name, title, was }, { how, tone }) {
    const home = boxOf(card);
    const wall = boxOf(list.current);
    const quick = { ...tone, duration: ms('--dur-quick') };
    // Its card is under all one sees of it, and another opens there: it has no way of its own to it
    const isParted = home.top > was.sheet.bottom;
    field.setAttribute('data-folds', '');
    // It lies where it was, and as far as its card is
    const top = Math.min(was.laid.top, home.top);
    const end = isParted ? was.laid.bottom : Math.max(was.laid.bottom, home.bottom);
    Object.assign(sheet.style, { left: `${wall.left - home.left}px`, top: `${top - home.top}px`, width: `${wall.width}px`, height: `${end - top}px` });
    const box = boxOf(sheet);
    const seen = cutTo(box, was.sheet, was.round);
    // Its words go where one sees them, wherever in a long one that is
    partsOf(sheet).forEach((part) => {
      const { light, top: at } = was.parts.get(part);
      const stays = `translateY(${at - boxOf(part).top}px)`;
      play(field, part, { opacity: [light, 0], transform: [stays, stays] }, { ...quick, fill: 'both' });
    });
    const laid = boxOf(name);
    if (isParted) {
      play(field, sheet, { opacity: [1, 0], clipPath: [seen, seen] }, { ...quick, fill: 'both' });
      play(field, name, { transform: [takenTo(laid, was.name), takenTo(laid, was.name)] }, { ...quick, fill: 'both' });
      card.style.background = 'var(--surface)';
      settled(field, play(field, card, { opacity: [was.cardLight, 1] }, { ...tone, duration: ms('--dur-slow') }));
      return;
    }
    settled(field, play(field, sheet, { clipPath: [seen, cutTo(box, home, 'var(--r-md)')] }, { ...how, fill: 'both' }));
    // The name goes back to its place on the card, whose words take over from it; from far over the window it doesn't come flying
    const last = { ...quick, delay: how.duration * 0.62 };
    play(field, name, { transform: [takenTo(laid, was.name), takenTo(laid, nameOn(name, title))] }, { ...how, fill: 'both' });
    play(field, name, { opacity: [was.nameEnds > 0 ? was.nameLight : 0, 0] }, { ...last, fill: 'both' });
    play(field, card, { opacity: [was.cardLight, 1] }, last);
  }
  /** It is a card again once that is over. */
  function settled(field, { finished }) {
    finished.then(() => settle(field), () => {});
  }
}
