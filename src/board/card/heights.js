import { SCREENS } from '../../playground/tools/look.js';
import { kept } from '../../tasks/kept.js';
import { fit } from './fit.js';

/*
  How tall a part of a page is on each screen is known only once it has stood there. It is remembered in this browser, so that a card has the
  room for the tallest of its versions from the beginning, and nothing under it moves as one goes from one to the next.
*/
const talls = kept('saadho-board-heights');

const idOf = (piece, version) => `${piece.name}/${version}`;

/** How tall it stands on a screen, px of that screen's window; undefined where that isn't known. */
export const tallOf = (piece, version, room) => (piece.screen ? SCREENS[room].tall : talls.read({})[idOf(piece, version)]?.[room]);

export function rememberTall(piece, version, room, tall) {
  if (piece.screen || tallOf(piece, version, room) === tall) return;
  const all = talls.read({});
  const id = idOf(piece, version);
  talls.write({ ...all, [id]: { ...all[id], [room]: tall } });
}

/** What `fit` is asked with, of one version. tallAt(room): how tall it is there */
export const screensOf = (piece, rooms, tallAt) => rooms.map((room) => ({ room, isWhole: Boolean(piece.screen), wide: SCREENS[room].wide, tall: tallAt(room) }));

/** The height a version needs on these screens; 0 where it isn't known. */
export function highOf(piece, version, rooms, size) {
  const tallAt = (room) => tallOf(piece, version, room);
  return rooms.every(tallAt) ? fit(screensOf(piece, rooms, tallAt), size).high : 0;
}
