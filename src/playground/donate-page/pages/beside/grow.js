import { ms, prefersReducedMotion } from '#lib/motion.js';

const GROWS_MS = 1700;
const GROWS = 'cubic-bezier(0.62, 0.02, 0.16, 1)';

/** Where all of a picture lies that fills a box: `object-fit: cover`, with `position` as object-position has it. */
function lies({ width, height, position }, box) {
  const [x, y] = position.split(' ').map((share) => parseFloat(share) / 100);
  const s = Math.max(box.width / width, box.height / height);
  return { x: box.x + (box.width - width * s) * x, y: box.y + (box.height - height * s) * y, w: width * s, h: height * s };
}

/**
 * A photograph grows out of its place on the page over the whole window: its frame opens to every side, and the picture in it goes to where it lies in the window,
 * so that nothing of it jumps, though it is cut otherwise there.
 * layer: as large as the window;  img: in it;  from: the box it comes from, and how round that is
 * photo: { width, height };  was, is: its object-position in the box, and in the window
 * Resolves once it is there. Reduced motion: it comes up by its light, as large as it is.
 */
export async function grow({ layer, img, from, round, photo, was, is }) {
  if (prefersReducedMotion() || !from) {
    await layer.animate({ opacity: [0, 1] }, { duration: ms('--dur-bloom'), easing: 'ease' }).finished;
    return;
  }
  const room = { x: 0, y: 0, width: layer.clientWidth, height: layer.clientHeight };
  const a = lies({ ...photo, position: was }, from);
  const b = lies({ ...photo, position: is }, room);
  // As large as all of it, for as long as it moves
  const asItLies = img.style.cssText;
  Object.assign(img.style, { position: 'absolute', maxWidth: 'none', left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px`, transformOrigin: '0 0' });
  const timing = { duration: GROWS_MS, easing: GROWS, fill: 'both' };
  const cut = `inset(${from.y}px ${room.width - from.x - from.width}px ${room.height - from.y - from.height}px ${from.x}px round ${round}px)`;
  const moves = [
    layer.animate({ clipPath: [cut, 'inset(0px 0px 0px 0px round 0px)'] }, timing),
    img.animate({ transform: [`translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.w / b.w})`, 'none'] }, timing),
  ];
  // It lies over itself: where the page shows something else there, it comes up first
  layer.animate({ opacity: [0, 1] }, { duration: ms('--dur'), easing: 'ease' });
  await Promise.all(moves.map((one) => one.finished));
  moves.forEach((one) => one.cancel());
  img.style.cssText = asItLies;
}
