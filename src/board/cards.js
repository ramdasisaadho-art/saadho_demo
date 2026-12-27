import { nameOf, NOT_PICKED, ON_SITE, standingOf } from '../playground/tools/piece.js';
import { nameOfVersion, noteOf } from '../playground/tools/pieces.js';
import { PAGES } from '../playground/tools/places.js';

/*
  The board's cards: the components (playground/tools/pieces.js) and the tasks (tasks/store.js) brought together. A card is a part of the
  site, with every component that was made for it and every task about it; a task about none is a card by itself. README.md says
  what is in one.
*/

/** The columns, in order. */
export const COLUMNS = { you: 'For you', making: 'Being made', done: 'Done', aside: 'Set aside' };

/** Whose turn it is, by the state of a task that is open. */
const TURN = { review: 'you', progress: 'making' };
const ORDER = ['review', 'progress', 'done'];
const placeOf = ({ state, isArchived }) => (isArchived ? ORDER.length : ORDER.indexOf(state));

/** The one with the newest change first; what no task tells the time of, last. */
export const newestFirst = (a, b) => (b.changed ?? '').localeCompare(a.changed ?? '');

/** Its tasks as one takes them up: what waits for the owner, what is being made, what is done, what was put away. */
const inTurn = (tasks) => tasks.toSorted((a, b) => placeOf(a) - placeOf(b) || newestFirst(a, b));

const turnOf = ({ state, isArchived }) => (isArchived ? undefined : TURN[state]);
export const isOnSite = ({ standing }) => standing.status === ON_SITE;

/**
 * An open task decides. With none, what is on the site is done; else what was last decided counts, and where nothing was, a component is
 * still being tried, unless all of it was turned down.
 */
function columnOf([first], versions) {
  if (first && turnOf(first)) return turnOf(first);
  if (versions.some(isOnSite)) return 'done';
  if (first) return first.isArchived ? 'aside' : 'done';
  return versions.every(({ standing }) => standing.status === NOT_PICKED) ? 'aside' : 'making';
}

/** Where one task of a card stands, among the columns. */
export const columnOfTask = (task, { versions }) => columnOf([task], versions);

const rankOf = ({ standing: { status } }) => (status === ON_SITE ? 0 : status === NOT_PICKED ? 2 : 1);

/** What was made for a part: what is on the site first, what was not picked last, and else folder by folder. */
function versionsOf(pieces) {
  const all = pieces.flatMap((piece) =>
    // One that hasn't said its versions has one, called so (piece.js)
    (piece.versions.length ? piece.versions : ['own']).map((version) => ({
      id: `${piece.name}/${version}`,
      piece: piece.name,
      version,
      name: nameOfVersion(piece, version),
      note: noteOf(piece, version) ?? '',
      standing: standingOf(piece, version),
    })),
  );
  return all.sort((a, b) => rankOf(a) - rankOf(b));
}

function cardOf(said, pieces, tasks) {
  const versions = versionsOf(pieces);
  const own = inTurn(tasks);
  return { ...said, versions, tasks: own, column: columnOf(own, versions), changed: own.toSorted(newestFirst)[0]?.changed ?? '' };
}

const SAID = Object.fromEntries(Object.entries(PAGES).flatMap(([page, { parts }]) => Object.entries(parts).map(([part, said]) => [`${page}/${part}`, said])));
/** An area that is called as a page of the site is: that page. */
const pageCalled = (area) => Object.keys(PAGES).find((page) => PAGES[page].name === area) ?? null;

/**
 * pieces: PIECES (pieces.js);  tasks: as the server tells them (tasks/server/answer.js)
 * Returns the cards in the order of the site: its pages, their parts, and then the tasks about none, the newest first.
 */
export function cardsOf(pieces, tasks) {
  const all = Object.values(pieces);
  const homes = new Set(all.map((piece) => piece.homes[0]));
  // A component that has a part on two pages is one card, at its home
  const homeOf = (part) => (homes.has(part) ? part : (all.find((piece) => piece.homes.includes(part))?.homes[0] ?? part));
  const about = Object.groupBy(tasks.filter(({ part }) => part), ({ part }) => homeOf(part));
  const keys = [...Object.keys(SAID), ...[...homes].filter((key) => !SAID[key]).sort()].filter((key) => homes.has(key) || about[key]);
  const parts = keys.map((key) => {
    const own = all.filter((piece) => piece.homes[0] === key);
    const said = SAID[key] ?? {};
    return cardOf({
      key,
      name: said.name ?? nameOf(key.split('/')[1]),
      about: said.about ?? own.find((piece) => piece.about)?.about ?? '',
      page: key.split('/')[0],
      parts: [...new Set([key, ...own.flatMap((piece) => piece.homes)])],
    }, own, about[key] ?? []);
  });
  const alone = tasks.filter(({ part }) => !part).sort(newestFirst)
    .map((task) => cardOf({ key: `task/${task.name}`, name: task.title, about: '', page: pageCalled(task.area), parts: [] }, [], [task]));
  return [...parts, ...alone];
}

/**
 * What lies on the board: each open task in its own column, and a card with nothing open once.
 * Returns [{ key, card, task: or null, column, changed }]
 */
export const tilesOf = (cards) => cards.flatMap((card) => {
  const open = card.tasks.filter(turnOf);
  if (!open.length) return [{ key: card.key, card, task: null, column: card.column, changed: card.changed }];
  return open.map((task) => ({ key: `task/${task.name}`, card, task, column: turnOf(task), changed: task.changed }));
});

/** The version a task is about: the one it names, or the one something was last said of; null where it is about all of them. */
export function versionAbout(task, { versions }) {
  const said = [task?.on, ...(task?.feedback ?? []).map(({ on }) => on).reverse()];
  return said.map((id) => id && versions.find((version) => version.id === id)).find(Boolean) ?? null;
}

/** Whether a card is seen on a page of the site; null: on any. */
export const isOn = ({ page: own, parts }, page) => !page || own === page || parts.some((part) => part.startsWith(`${page}/`));

/** The card an address names: by its part, or else by another part of the same, or by one of its tasks. */
export const cardAsked = (cards, key) =>
  cards.find((card) => card.key === key) ?? cards.find(({ parts, tasks }) => parts.includes(key) || tasks.some(({ name }) => key === `task/${name}`));
