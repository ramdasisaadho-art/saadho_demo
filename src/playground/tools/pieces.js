/*
  The playground's collection: one folder for each component, src/playground/<name>/, and in it a
  piece.jsx that says how it is shown. A new folder is in the collection by being there.

    export default {
      title,      its name in plain words (left out: its folder's)
      about,      what it is, in one sentence (left out: nothing is said)
      group,      what it is for: 'Sharing', 'After a talk' (GROUPS below), or a new word of its own, which then stands
                  after those (left out: guessed from its folder's name, or last of all, under UNSORTED)
      uses,       where it stands: '/talks', or by version, { gold: '/talks', dusk: '/study/talks?tags=beads' }, or several
                  of one, ['/talks', '/study/talks?tags=beads']. An address of the site: it is on the site; one of a study:
                  it is being tried. Left out: it is being tried, here alone;  {}: it was not picked
                  (These four, and wide, are read before the piece is loaded, so each is written out, with no name of the file's in it)
      on,         what it lies on, the first being its own: ['night', 'paper'] (grounds.js; left out: all of them)
      states,     { name: its props in that state }, the first as it stands at rest. `as: 'hover'` among them
                  ('active', 'focus-visible', or several: 'hover active') shows each thing to press in it as
                  if the pointer or the keyboard were on it: its CSS stays the real :hover
      ways,       [['playing', 'paused'], …]: the ways between two states, to be played
      wide,       true: it fills the room it is given;  'page': from edge to edge, as a part of a page does
      screen,     true: it needs a screen of its own (it lies over the page, or closes at a press elsewhere)
      tile,       how it is seen small, in the collection, where its version on the site at rest and whole isn't best:
                  { state, version, width, height } (the width it is made for, px; the height of a screen of its own), and
                  of a long list { ends: '.card:nth-child(2)' }: what its picture ends with
      draw,       ({ go, state, on, ...props }) => <PlayRing {...props} onClick={() => go('playing')} />
                  go('playing') takes it to another state, as a press on the page would
                  on: the name of its ground
      versions,   in place of draw, several to compare: { ring: draw, bead: draw }
    }
*/
const FILES = import.meta.glob('../*/piece.jsx');
const TEXTS = import.meta.glob('../*/piece.jsx', { query: '?raw', import: 'default', eager: true });
const pathOf = (name) => `../${name}/piece.jsx`;

/** The names of all there are: a folder's name, and the piece's in the address. */
export const PIECE_NAMES = Object.keys(FILES).map((path) => path.split('/')[1]).sort();

/** What the pieces are for, as a visitor of the site would say it and in the order one meets them there, each with the folders' names that say so by themselves.
    Only for the order: a word that isn't here is a group too. */
const GROUPS = {
  'Finding a talk': /^(subject|bead|lit|find|filter|search|bar|pebble)/,
  'A talk’s card': /^(card|first|drawer)/,
  'Search results': /^(found|list-to)/,
  'The talk’s page': /^(play|film|read|said|word)/,
  'After a talk': /^next/,
  Sharing: /^(share|social)/,
  'A program’s page': /^(program|price)/,
  'Buttons and marks': /^(button|brush|icon|mark|line)/,
  Movement: /^(sheet|soft|scroll|unfold)/,
};
export const UNSORTED = 'Not sorted yet';

/** The order in a group: what is on the site, then what is being tried, the newest first. came: { name: when } */
export const byStanding = (came = {}) => (a, b) =>
  STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) || (came[b.name] ?? '9').localeCompare(came[a.name] ?? '9') || a.name.localeCompare(b.name);

/** The pieces by what they are for: [[group, its pieces]], in the order of GROUPS, then the others' own words. */
export function grouped(pieces) {
  const names = new Set([...Object.keys(GROUPS), ...pieces.map((piece) => piece.group).filter((name) => name !== UNSORTED), UNSORTED]);
  return [...names].map((name) => [name, pieces.filter((piece) => piece.group === name)]).filter(([, own]) => own.length);
}

export const ON_SITE = 'On the site';
export const TRIED = 'Being tried';
export const NOT_PICKED = 'Not picked';
export const STATUSES = [ON_SITE, TRIED, NOT_PICKED];

/** play-ring: Play ring */
export const nameOf = (name) => name[0].toUpperCase() + name.slice(1).replaceAll('-', ' ');

/** What a piece's file says under `field`, without running it: a text, or a small list written out. */
function written(name, field) {
  const [, said] = TEXTS[pathOf(name)].match(new RegExp(`^  ${field}: ([\\s\\S]*?),\\n(?=  \\w|};)`, 'm')) ?? [];
  try {
    return said && new Function(`return (${said})`)();
  } catch {
    // It takes something of the file's own: unsaid, as far as one can tell from here
    return undefined;
  }
}

/** uses, as a list: [{ version, or null for all of them; address; isSite }] */
const placesOf = (uses = {}) =>
  Object.entries(typeof uses === 'object' && !Array.isArray(uses) ? uses : { '': uses }).flatMap(([version, addresses]) =>
    [addresses].flat().map((address) => ({ version: version || null, address, isSite: !address.startsWith('/study/') })),
  );

/** What is known of a piece before it is loaded: { name, title, about, group, places, isBig, status }. */
export function toldOf(name) {
  const said = (field) => written(name, field);
  const uses = said('uses');
  const places = placesOf(uses);
  return {
    name,
    title: said('title') ?? nameOf(name),
    about: said('about'),
    group: said('group') ?? Object.keys(GROUPS).find((one) => GROUPS[one].test(name)) ?? UNSORTED,
    places,
    isBig: Boolean(said('wide')),
    status: places.some((p) => p.isSite) ? ON_SITE : uses && !places.length ? NOT_PICKED : TRIED,
  };
}

/** The version one sees first: the one on the site, or the one being tried, or simply the first. */
export const mainVersion = ({ versions, places }) => [...places].sort((a, b) => b.isSite - a.isSite).find((p) => versions[p.version])?.version ?? Object.keys(versions)[0];

/** A piece by its name, with whatever it left unsaid. */
export async function pieceNamed(name) {
  if (!FILES[pathOf(name)]) throw new Error(`there is no src/playground/${name}/piece.jsx`);
  const { states = { 'at rest': {} }, ways = [], draw, versions = { own: draw }, ...rest } = (await FILES[pathOf(name)]()).default;
  const wrong = ways.flat().find((state) => !states[state]);
  if (wrong) throw new Error(`a way of “${name}” names the state “${wrong}”, which it hasn't: ${Object.keys(states).join(', ')}`);
  if (Object.values(versions).some((v) => typeof v !== 'function')) throw new Error(`“${name}” needs a draw, or versions that are each one`);
  return { ...rest, ...toldOf(name), states, ways, versions };
}
