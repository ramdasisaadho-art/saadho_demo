import { pageGroups, sectionGroups } from './choiceGroups.js';
import { panelRows } from './parts.js';
import { asksOf, setsAt } from './readySets.js';

/** The page as its MDX says, among the ready looks. */
const OWN = '';
const NAME = 'Ready looks';

const groupsIn = (panel) => panel.flatMap(({ rows }) => rows.map(({ group }) => group));
/** What is on show, as one line of words to compare by. */
const shownBy = (groups) => groups.map(({ keys, current }) => `${keys[0]}=${current}`).join('&');

/**
 * The panel's first line, the page's ready looks (readySets.js), or nothing where it has none. One is on when the page shows just what it
 * asks for, however the address says it; with a mix of one's own none is.
 * panel: the panel's other lines, as panelRows gives them;  page: { theme, marks }: the page's own look
 */
export function setRow(panel, sections, page) {
  const sets = setsAt(window.location.pathname);
  if (!sets.length || !panel.length) return undefined;
  const all = groupsIn(panel);
  const now = shownBy(all);
  const isOn = (set) => {
    const choices = new URLSearchParams(set.asks);
    return shownBy(groupsIn(panelRows(choices, sections, pageGroups(choices, page)))) === now;
  };
  const options = [{ name: OWN, title: 'The page as it is', asks: '' }, ...sets];
  return {
    name: NAME,
    about: 'Several choices kept together. Each can still be changed by itself.',
    at: () => null,
    group: {
      label: NAME,
      key: 'set',
      keys: ['set'],
      own: OWN,
      current: options.find(isOn)?.name,
      options: options.map(({ name, title, about }) => ({ name, label: title, about, note: null })),
      // It takes the place of all that was chosen
      changes: (name) => ({ ...Object.fromEntries(all.flatMap((g) => g.keys).map((key) => [key, null])), set: name || null }),
    },
  };
}

/** Says in the console which ready looks name a part or a design that isn't there (any more), or that the address asks for one that isn't. */
export function tellMistakes(choices, sections, looks) {
  const sets = setsAt(window.location.pathname);
  const groups = [...Object.values(looks), ...sections.flatMap((section) => sectionGroups(choices, section, looks, sections))];
  const tell = (what) => console.warn(`Ready looks (src/studies/readySets.js): ${what}`);
  for (const set of sets) {
    for (const [key, name] of Object.entries(asksOf(set))) {
      const group = groups.find(({ keys }) => keys.includes(key));
      if (!group) tell(`“${set.name}” asks for ${key}=${name}, but this page has no part “${key}”.`);
      else if (!group.options.some((o) => o.name === name)) tell(`“${set.name}” asks for ${key}=${name}, but “${key}” has no design “${name}”. The page’s own stands there. There are: ${group.options.map((o) => o.name).join(', ')}.`);
    }
  }
  const asked = choices.get('set');
  if (sets.length && asked && !sets.some(({ name }) => name === asked)) tell(`the address asks for “${asked}”, but there are only: ${sets.map(({ name }) => name).join(', ')}.`);
}
