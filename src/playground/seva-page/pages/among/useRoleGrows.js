import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { over, under } from '#lib/around.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { bringIn, glide, howItGoes } from './glide.js';

const LASTS = '--widen';
const boxOf = (el) => el.getBoundingClientRect();
const radius = (el) => getComputedStyle(el).borderRadius;
/** What cuts a box (as it is laid) to another that lies within it. */
const cutTo = (box, other, round) =>
  `inset(${other.top - box.top}px ${box.right - other.right}px ${box.bottom - other.bottom}px ${other.left - box.left}px round ${round})`;

/** Moves the sheet's name to where the card's stands, and makes it as large as that. */
const asOn = (name, title, place) => {
  const now = boxOf(name);
  const size = (el) => parseFloat(getComputedStyle(el).fontSize);
  return `translate(${place.left - now.left}px, ${place.top - now.top}px) scale(${size(title) / size(name)})`;
};

/**
 * A card of the wall grows into its role's sheet, and the sheet goes back into the card. The sheet lies as it will lie, and is cut to the card: it
 * opens from there to its edges, and the role's name goes along, from where it stood on the card; the other words come and go by light. The rest of the
 * row, and all under it, makes room.
 *
 * list: a ref to the wall. Its fields are <li>; one with a role has data-role, its card data-card, the name on it data-title; its sheet data-sheet, the name
 *       there data-name, and what else is in it data-part;
 *       and the photograph that takes the place of an open one in its row has data-instead
 * change(key or null): sets the state
 * Returns turn(from, to, { byKeys }): keys, or null. data-folds is on a field as long as its sheet is on the way back (among-roles.css)
 */
export function useRoleGrows(list, change) {
  const running = useRef([]);
  const play = (el, frames, how) => running.current.push(el.animate(frames, how));
  const fieldOf = (key) => key && list.current.querySelector(`[data-role="${CSS.escape(key)}"]`);

  return (from, to, { byKeys = false } = {}) => {
    const opens = fieldOf(to);
    const closes = fieldOf(from);
    // Another press goes on from what there is: nothing is left halfway
    running.current.splice(0).forEach((one) => one.cancel());
    list.current.querySelectorAll('[data-folds]').forEach((el) => el.removeAttribute('data-folds'));

    const card = opens?.querySelector('[data-card]');
    const cardWas = card && boxOf(card);
    const titleWas = card && boxOf(card.querySelector('[data-title]'));
    const sheet = closes?.querySelector('[data-sheet]');
    const sheetWas = sheet && boxOf(sheet);
    const nameWas = sheet && boxOf(sheet.querySelector('[data-name]'));
    // Both lie in their fields again as they are laid there
    closes?.querySelector('[data-card]').removeAttribute('style');
    opens?.querySelector('[data-sheet]').removeAttribute('style');
    const things = [...list.current.children, ...under(list.current), ...over(list.current)].filter((el) => el !== opens && el !== closes && !('instead' in el.dataset));
    const instead = () => (opens ? [...list.current.querySelectorAll('[data-instead]')].map((el) => [el, cardWas]) : []);
    glide(things, () => flushSync(() => change(to)), { keeps: opens ?? closes, comes: instead, lasts: LASTS });

    if (opens) opens.querySelector('[data-name]').focus({ preventScroll: true });
    else closes?.querySelector('[data-card]').focus({ preventScroll: true, focusVisible: byKeys });

    const how = howItGoes(LASTS);
    const tone = { easing: token('--ease-tone'), fill: 'backwards' };
    if (prefersReducedMotion()) {
      [opens?.querySelector('[data-sheet]'), closes?.querySelector('[data-card]')].forEach((el) => el && play(el, { opacity: [0, 1] }, { ...tone, duration: ms('--dur-slow') }));
    } else {
      if (opens) grows(opens, cardWas, titleWas, { how, tone });
      if (closes) folds(closes, sheetWas, nameWas, { how, tone });
    }
    if (opens) bringIn(opens);
  };

  function grows(field, cardWas, titleWas, { how, tone }) {
    const card = field.querySelector('[data-card]');
    const sheet = field.querySelector('[data-sheet]');
    const box = boxOf(sheet);
    play(sheet, { clipPath: [cutTo(box, cardWas, 'var(--r-md)'), `inset(0px round ${radius(sheet)})`] }, how);
    for (const part of sheet.querySelectorAll('[data-part]')) play(part, { opacity: [0, 1] }, { ...tone, duration: ms('--dur-slow'), delay: how.duration * 0.2 });
    const name = sheet.querySelector('[data-name]');
    play(name, { transform: [asOn(name, field.querySelector('[data-title]'), titleWas), 'none'] }, how);
    play(name, { opacity: [0, 1] }, { ...tone, duration: ms('--dur-quick') });
    // The card's own words, where they were
    const { left, top } = boxOf(field);
    Object.assign(card.style, { left: `${cardWas.left - left}px`, top: `${cardWas.top - top}px`, width: `${cardWas.width}px`, height: `${cardWas.height}px` });
    play(card, { opacity: [1, 0], visibility: ['visible', 'visible'] }, { ...tone, duration: ms('--dur-quick') });
  }

  function folds(field, sheetWas, nameWas, { how, tone }) {
    const card = field.querySelector('[data-card]');
    const sheet = field.querySelector('[data-sheet]');
    const home = boxOf(card);
    const wall = boxOf(list.current);
    field.setAttribute('data-folds', '');
    Object.assign(sheet.style, { left: `${wall.left - home.left}px`, width: `${wall.width}px`, height: `${sheetWas.height}px` });
    const box = boxOf(sheet);
    const by = sheetWas.top - box.top;
    const one = sheet.animate(
      { clipPath: [`inset(0px round ${radius(sheet)})`, cutTo(box, home, 'var(--r-md)')], transform: [`translateY(${by}px)`, 'none'] },
      { ...how, fill: 'forwards' },
    );
    running.current.push(one);
    for (const part of sheet.querySelectorAll('[data-part]')) play(part, { opacity: [1, 0] }, { ...tone, duration: ms('--dur-quick'), fill: 'both' });
    // The name goes back to its place on the card, whose words take over from it
    const name = sheet.querySelector('[data-name]');
    const title = card.querySelector('[data-title]');
    const last = { ...tone, duration: ms('--dur-quick'), delay: how.duration * 0.62 };
    play(name, { transform: [`translate(${nameWas.left - boxOf(name).left}px, ${nameWas.top - boxOf(name).top - by}px)`, asOn(name, title, boxOf(title))] }, { ...how, fill: 'both' });
    play(name, { opacity: [1, 0] }, { ...last, fill: 'both' });
    play(card, { opacity: [0, 1] }, last);
    one.finished.then(
      () => {
        field.removeAttribute('data-folds');
        running.current.splice(0).forEach((each) => each.cancel());
      },
      () => {},
    );
  }
}
