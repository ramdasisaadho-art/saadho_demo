/*
  The playground's collection: one folder for each component, src/playground/<name>/, and in it a
  piece.jsx that says how it is shown. A new folder is in the collection by being there.

    export default {
      about,      what it is, in a few words (left out: nothing is said)
      on,         what it lies on, the first being its own: ['night', 'paper'] (grounds.js; left out: all of them)
      states,     { name: its props in that state }, the first as it stands at rest. `as: 'hover'` among them
                  ('active', 'focus-visible', or several: 'hover active') shows each thing to press in it as
                  if the pointer or the keyboard were on it: its CSS stays the real :hover
      ways,       [['playing', 'paused'], …]: the ways between two states, to be played
      wide,       true: it fills the room it is given;  'page': from edge to edge, as a part of a page does
      screen,     true: it needs a screen of its own (it lies over the page, or closes at a press elsewhere)
      draw,       ({ go, state, on, ...props }) => <PlayRing {...props} onClick={() => go('playing')} />
                  go('playing') takes it to another state, as a press on the page would;  on: its ground's name
                  on: the name of its ground
      versions,   in place of draw, several to compare: { ring: draw, bead: draw }
    }
*/
const FILES = import.meta.glob('../*/piece.jsx');
const pathOf = (name) => `../${name}/piece.jsx`;

/** The names of all there are: a folder's name, and the piece's in the address. */
export const PIECE_NAMES = Object.keys(FILES).map((path) => path.split('/')[1]).sort();

/** play-ring: Play ring */
export const titleOf = (name) => name[0].toUpperCase() + name.slice(1).replaceAll('-', ' ');

/** A piece by its name, with whatever it left unsaid. */
export async function pieceNamed(name) {
  if (!FILES[pathOf(name)]) throw new Error(`there is no src/playground/${name}/piece.jsx`);
  const { states = { 'at rest': {} }, ways = [], draw, versions = { own: draw }, ...rest } = (await FILES[pathOf(name)]()).default;
  const wrong = ways.flat().find((state) => !states[state]);
  if (wrong) throw new Error(`a way of “${name}” names the state “${wrong}”, which it hasn't: ${Object.keys(states).join(', ')}`);
  if (Object.values(versions).some((v) => typeof v !== 'function')) throw new Error(`“${name}” needs a draw, or versions that are each one`);
  return { name, states, ways, versions, ...rest };
}
