import { go, link } from '../playground/tools/address.js';
import { PAGES } from '../playground/tools/places.js';
import { COLUMNS } from './cards.js';

/*
  Where one is on the board, as the address says it, so that a link shows exactly that:
    /board?page=talks                       the cards of one page of the site; without `page`, all there are
          &column=done                      which column is seen where there is room for one only
          &whole=done                       the column that shows all it has, and not only the newest
    /board/components?page=talks            the same cards as a gallery
    /board/talk/play-ring                   a card that is a part of the site
          ?task=a-new-word                  the task beside it, where it has several; without it the first (cards.js)
          &version=play-button/strings      which of its versions is on show; what else is chosen on it is said as the
                                            playground says it (playground/tools/look.js: room, state, way)
    /board/task/a-new-word                  a card that is a task alone; of a task that has a part, that part's card, with this task
    /board/still/play-button/strings        one version's small picture and nothing else, to be photographed (stills.js)
*/
const ROOT = '/board';
export const COMPONENTS = 'components';
const STILL = 'still';
const TASK = 'task/';

function withAsked(path, asked) {
  const said = new URLSearchParams(Object.entries(asked).filter(([, value]) => value)).toString().replaceAll('%2F', '/');
  return said ? `${path}?${said}` : path;
}

export const boardAt = (asked = {}) => withAsked(ROOT, asked);
export const componentsAt = (asked = {}) => withAsked(`${ROOT}/${COMPONENTS}`, asked);
/** task: the name of one of the card's;  version: 'play-button/strings', the id of one of its versions */
export const cardAt = (key, { task, version } = {}) => withAsked(`${ROOT}/${key.split('/').map(encodeURIComponent).join('/')}`, { task: key === `${TASK}${task}` ? null : task, version });

/**
 * What an address says, with `address` itself:
 *   { is: 'board' | 'components', page, column, whole }   page: a key of PAGES, or null: all of them
 *   { is: 'card', key, task: a task's name, or null; version }
 *   { is: 'still', piece, version }
 */
export function placeOf(address) {
  const [path, asked] = address.split('?');
  const params = new URLSearchParams(asked);
  const [first = '', ...more] = path.slice(ROOT.length + 1).split('/').map(decodeURIComponent);
  if (first === STILL) return { address, is: STILL, piece: more[0], version: more[1] };
  if (first && first !== COMPONENTS) {
    const key = [first, ...more].join('/');
    return { address, is: 'card', key, task: params.get('task') ?? (key.startsWith(TASK) ? key.slice(TASK.length) : null), version: params.get('version') };
  }
  const of = (key, names) => (Object.hasOwn(names, params.get(key)) ? params.get(key) : null);
  return { address, is: first || 'board', page: of('page', PAGES), column: of('column', COLUMNS), whole: of('whole', COLUMNS) };
}

/** For whatever opens a card: a step for the browser's back button, and it is found again when one comes back (board/useOpening.js, tileOf). */
export const opens = (card, task) => ({ ...link(cardAt(card.key, { task: task?.name })), 'data-card': card.key, 'data-task': task?.name });

/** For what is chosen where one is, a version, a column: no step, so that Back leads out of the card at once. */
export const chooses = (href) => ({
  ...link(href),
  onClick(e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    go(href, { isStep: false });
  },
});
