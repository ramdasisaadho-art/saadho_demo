import { useSyncExternalStore } from 'react';
import { inOrder, nameOf, ON_SITE, placesOf, standingOf } from './piece.js';
import { PAGES } from './places.js';

/*
  The playground's collection: one folder for each component, src/playground/<name>/, and in it a
  piece.jsx that says how it is shown. A new folder is in the collection by being there, and out of it once it is gone:
  no list names the pieces.

    export default {
      part,       which part of the site it was made for: ['talks/card'], as places.js has them; of several the first is its home. A
                  word that isn't there makes a part of its own: ['talks/Foot']; left out, it is found by the folder's name
      tab,        what it is called among the pieces of that part, in plain words: 'Opens, film moves'
      names,      its versions, in plain words: { aside: 'Film steps aside' }
      about,      what it is, in one sentence, where the part's own isn't enough
      uses,       where it stands: '/talks', or by version, { gold: '/talks', dusk: '/study/talks?tags=beads' }, or several
                  of one, ['/talks', '/study/talks?tags=beads']. An address of the site: it is on the site; one of a study:
                  it is being tried. Left out: it is being tried, here alone;  {}: it was not picked
      picked,     the version that was chosen and is on its way to the site: 'thread' (until uses says where it stands there)
      shows,      the thing itself, where that isn't all that is drawn: a selector, '.face-list > :first-child', or one for each
                  version, { wall: '.among__list' }. Its small picture is cut to it
      on,         what it lies on, the first being its own: ['night', 'paper'] (grounds.js; left out: all of them)
      wide,       true: it fills the room it is given;  'page': from edge to edge, as a part of a page does
      screen,     true: it needs a screen of its own (it lies over the page, or closes at a press elsewhere)
      tile,       how it is seen at first, where at rest on its own ground isn't best: { state, on, width, height, from } (the
                  width it is made for, px; the height of a screen of its own, and how far down it one looks; on: also by version)
                  (All of these are read before the piece is loaded, so each begins a line and is written out, with no name of the
                  file's in it)
      states,     { name: its props in that state }, the first as it stands at rest. `as: 'hover'` among them
                  ('active', 'focus-visible', or several: 'hover active') shows each thing to press in it as
                  if the pointer or the keyboard were on it: its CSS stays the real :hover
      ways,       [['playing', 'paused'], …]: the ways between two states, to be played
      draw,       ({ go, state, on, ...props }) => <PlayRing {...props} onClick={() => go('playing')} />
                  go('playing') says that a press on it has taken it to another state
                  on: the name of its ground
      versions,   in place of draw, several to compare: { ring: draw, bead: draw }
    }
*/
const TEXTS = import.meta.glob('../*/piece.jsx', { query: '?raw', import: 'default', eager: true });
const NAMES = Object.keys(TEXTS).map((path) => path.split('/')[1]).sort();

/** Stands for whatever the file has under a name, so that a list can be read without it. */
const anything = new Proxy(() => {}, { get: () => anything, apply: () => anything });
const scope = new Proxy({}, { has: () => true, get: (_, key) => (key === Symbol.unscopables ? undefined : anything) });

/** What a piece's file says under `field`, without running it. */
function written(name, field, given) {
  const [, said] = TEXTS[`../${name}/piece.jsx`].match(new RegExp(`^  ${field}: ([\\s\\S]*?),\\n(?=  \\w|};)`, 'm')) ?? [];
  try {
    return said && (given ? new Function('scope', `with (scope) return (${said})`)(given) : new Function(`return (${said})`)());
  } catch {
    // It takes something of the file's own: unsaid, as far as one can tell from here
    return undefined;
  }
}

const partsAt = Object.entries(PAGES).flatMap(([page, { parts }]) => Object.keys(parts).map((part) => ({ page, part })));

/** The part a piece is of: 'talks/card'. Of one that doesn't say: the first word of its folder's name that is one of them. */
function homesOf(name, said) {
  if (said) return [said].flat().map((one) => (PAGES[one.split('/')[0]] && one.includes('/') ? one : `every/${one}`));
  const by = (is) => partsAt.find(({ part }) => is(part));
  const { page, part } = by((key) => name.startsWith(key)) ?? name.split('-').map((word) => by((key) => key === word)).find(Boolean) ?? { page: 'every', part: nameOf(name) };
  return [`${page}/${part}`];
}

/** What is known of a piece before it is loaded: the fields above, with `name` and `homes`. */
function toldOf(name) {
  const said = (field) => written(name, field);
  const names = said('names') ?? {};
  const told = {
    name,
    homes: homesOf(name, said('part')),
    // title: what they said before they had a part
    tab: said('tab') ?? said('title') ?? nameOf(name),
    names,
    ...Object.fromEntries(['about', 'uses', 'picked', 'shows', 'on', 'wide', 'screen', 'tile'].map((field) => [field, said(field)])),
  };
  const versions = Object.keys(written(name, 'versions', scope) ?? {});
  return { ...told, versions: inOrder(told, versions.length ? versions : Object.keys(names)) };
}

/** All there are, by name. */
export let PIECES = Object.fromEntries(NAMES.map((name) => [name, toldOf(name)]));

const listeners = new Set();
const follow = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const usePieces = () => useSyncExternalStore(follow, () => PIECES);

/** Its versions, states and ways, as it says itself once a frame has loaded it (Alone.jsx). */
export function learn({ name, versions, states, ways }) {
  if (!PIECES[name] || PIECES[name].states) return;
  PIECES = { ...PIECES, [name]: { ...PIECES[name], versions: inOrder(PIECES[name], versions), states, ways } };
  listeners.forEach((l) => l());
}

/** gold: 'Gold, and an outline' */
export const nameOfVersion = ({ names, tab, versions }, version) => names[version] ?? (versions.length > 1 ? nameOf(version) : tab);

export { placesOf };
export const isOnSite = (piece) => piece.versions.some((version) => standingOf(piece, version).status === ON_SITE);
/** Kinds of one thing, all of them in use: not alternatives. */
const isKinds = (piece) => piece.versions.length > 1 && piece.versions.every((version) => standingOf(piece, version).status === ON_SITE);
/** How many versions there are of a part, in words. */
export function countOf({ pieces }) {
  const n = pieces.reduce((all, { versions }) => all + Math.max(1, versions.length), 0);
  if (n === 1) return { n, said: ['one', standingOf(pieces[0], pieces[0].versions[0]).status?.toLowerCase()].filter(Boolean).join(', ') };
  return { n, said: pieces.every(isKinds) ? `${n} kinds, all on the site` : `${n} alternatives` };
}

const byStanding = (a, b) => isOnSite(b) - isOnSite(a) || Boolean(b.uses && Object.keys(b.uses).length) - Boolean(a.uses && Object.keys(a.uses).length) || a.name.localeCompare(b.name);

/** A page's parts that have pieces, in the page's order, and then those nobody knows: [{ key, page, name, about, …, pieces }]. */
export function partsOf(page) {
  const { parts } = PAGES[page];
  const all = Object.values(PIECES);
  const own = all.flatMap(({ homes }) => homes).filter((home) => home.startsWith(`${page}/`)).map((home) => home.slice(page.length + 1));
  const keys = [...Object.keys(parts), ...new Set(own.filter((key) => !parts[key]).sort())];
  return keys.flatMap((key) => {
    const pieces = all.filter(({ homes }) => homes.includes(`${page}/${key}`)).sort(byStanding);
    return pieces.length ? [{ key, page, name: nameOf(key), ...parts[key], pieces }] : [];
  });
}

/** The part a piece is looked at in: its home, or the one it has on `page`. */
export function partOf({ homes }, page) {
  const home = homes.find((one) => one.startsWith(`${page}/`)) ?? homes[0];
  return partsOf(home.split('/')[0]).find(({ key }) => home.endsWith(`/${key}`));
}
