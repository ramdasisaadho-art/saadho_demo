import { ms, prefersReducedMotion, token } from '#lib/motion.js';

const boxOf = (el) => el.getBoundingClientRect();
const round = (el, { height }) => `${Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, height / 2)}px`;

/** What cuts a box to another. */
const cutTo = (box, other, corner) =>
  `inset(${other.top - box.top}px ${box.right - other.right}px ${box.bottom - other.bottom}px ${other.left - box.left}px round ${corner})`;

/** Where all of a picture lies that covers a box, what is cut away of it too. */
function laidIn(img, box) {
  const { naturalWidth: w, naturalHeight: h } = img;
  const [x, y] = getComputedStyle(img).objectPosition.split(' ').map((share) => parseFloat(share) / 100);
  const scale = Math.max(box.width / w, box.height / h);
  return { left: box.left + (box.width - w * scale) * x, top: box.top + (box.height - h * scale) * y, width: w * scale, height: h * scale };
}

const at = (el, box, from) => Object.assign(el.style, { position: 'absolute', left: `${box.left - from.left}px`, top: `${box.top - from.top}px`, width: `${box.width}px`, height: `${box.height}px` });

/**
 * A photograph on the page grows into the layer that is open, or the layer goes back into it. The layer lies as it will lie, and is cut to the
 * photograph's place; the photograph itself, whole, goes from the way it is cut there to the way it is cut at the layer's top, so that nothing in it is
 * ever stretched; the name goes along, and the other words come and go by light. Out of a button only the paper grows.
 *
 * It and the Seva page's roles (seva-page/pages/among/useRoleGrows.js) are one gesture: there a card makes room for itself among others, here what
 * opens lies over the page, so that the page stands still. The two are to become one.
 *
 * layer:  { card, air, flight }: the paper, the mist round it, and the empty box on the paper the photograph goes in
 * place:  on the page: the photograph's button (data-photo, in it data-words and data-name), or a button
 * shot:   the <img> it becomes, its frame is its parent; title: the name in the layer; parts: the other words
 * opens:  true, or false on its way back
 * Returns { finished, turn() }: turn() has it go back from where it is.
 */
export function fly({ card, air, flight }, { place, shot, title, parts, opens }) {
  const running = [];
  const play = (el, closed, open, how) => {
    const names = Object.keys(closed);
    const frames = Object.fromEntries(names.map((name) => [name, opens ? [closed[name], open[name]] : [open[name], closed[name]]]));
    running.push(el.animate(frames, { fill: 'both', ...how }));
  };
  const tone = (time) => ({ duration: ms(time), easing: token('--ease-tone') });
  const over = () => {
    running.forEach((one) => one.cancel());
    flight.replaceChildren();
    card.removeAttribute('data-flies');
  };
  const result = () => ({ finished: Promise.all(running.map((one) => one.finished)).then(() => over, () => over), turn: () => running.forEach((one) => one.reverse()) });

  if (prefersReducedMotion()) {
    play(card, { opacity: 0 }, { opacity: 1 }, tone('--dur-slow'));
    play(air, { opacity: 0 }, { opacity: 1 }, tone('--dur-slow'));
    return result();
  }

  const how = { duration: ms(opens ? '--widen' : '--dur-slow'), easing: token(opens ? '--ease-unfold' : '--ease-fold') };
  const box = boxOf(card);
  const home = boxOf(place);
  const corner = round(place, home);
  play(card, { clipPath: cutTo(box, home, corner) }, { clipPath: `inset(0px 0px 0px 0px round ${round(card, box)})` }, how);
  play(air, { opacity: 0 }, { opacity: 1 }, how);
  parts.forEach((part) => play(part, { opacity: 0 }, { opacity: 1 }, opens ? { ...tone('--dur-slow'), delay: how.duration * 0.42 } : tone('--dur-quick')));

  const picture = place.querySelector('img');
  if ('photo' in place.dataset && picture.naturalWidth && shot) {
    card.setAttribute('data-flies', '');
    const frame = boxOf(shot.parentElement);
    // Scrolled away in the layer, it isn't fetched from there: the paper closes over its place, and it comes to light in it
    const isFar = frame.bottom < box.top + 60;
    const from = laidIn(picture, home);
    const to = isFar ? from : laidIn(shot, frame);
    const pane = document.createElement('div');
    at(pane, box, box);
    const whole = picture.cloneNode();
    whole.removeAttribute('style');
    whole.removeAttribute('class');
    at(whole, to, box);
    Object.assign(whole.style, { maxWidth: 'none', transformOrigin: '0 0' });
    pane.append(whole);
    // Its name and the dark under it stay behind, and give way at once
    const words = place.querySelector('[data-words]').cloneNode(true);
    const said = document.createElement('div');
    at(said, home, box);
    said.append(words);
    pane.append(said);
    flight.append(pane);
    play(whole, { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` }, { transform: 'none' }, how);
    if (isFar) play(pane, { opacity: 0, clipPath: cutTo(box, home, corner) }, { opacity: 0, clipPath: cutTo(box, home, corner) }, how);
    else play(pane, { clipPath: cutTo(box, home, corner) }, { clipPath: cutTo(box, frame, '0px') }, how);
    if (isFar) running.push(pane.animate({ opacity: [0, 1] }, { ...tone('--dur-draw'), delay: how.duration * 0.3, fill: 'both' }));
    play(said, { opacity: 1 }, { opacity: 0 }, opens ? tone('--dur-quick') : { ...tone('--dur-quick'), delay: how.duration * 0.7 });

    if (title && !isFar) {
      const name = place.querySelector('[data-name]');
      const size = (el) => parseFloat(getComputedStyle(el).fontSize);
      const there = boxOf(name);
      const here = boxOf(title);
      play(title, { transform: `translate(${there.left - here.left}px, ${there.top - here.top}px) scale(${size(name) / size(title)})`, color: getComputedStyle(name).color }, { transform: 'none', color: getComputedStyle(title).color }, how);
      play(title, { opacity: 0 }, { opacity: 1 }, opens ? tone('--dur-quick') : { ...tone('--dur-quick'), delay: how.duration * 0.6 });
    }
  } else {
    // The button lies on the paper at first, and goes by light
    const words = place.cloneNode(true);
    words.removeAttribute('id');
    at(words, home, box);
    words.style.margin = '0';
    flight.append(words);
    play(words, { opacity: 1 }, { opacity: 0 }, opens ? tone('--dur-draw') : { ...tone('--dur-quick'), delay: how.duration * 0.66 });
    if (title) play(title, { opacity: 0 }, { opacity: 1 }, opens ? { ...tone('--dur-slow'), delay: how.duration * 0.42 } : tone('--dur-quick'));
  }
  return result();
}
