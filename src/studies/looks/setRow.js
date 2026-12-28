import { pageGroups, sectionGroups } from '../choiceGroups.js';
import { panelRows } from '../parts.js';
import { Looks } from './Looks.jsx';
import { asksOf, setAsked, setsAt } from './readySets.js';

/** The page as its MDX says, among the ready looks. */
const OWN = '';
const NAME = 'Ready looks';

const groupsIn = (panel) => panel.flatMap(({ rows }) => rows.map(({ group }) => group));
/** What is on show, as one line of words to compare by. */
const shownBy = (groups) => groups.map(({ keys, current }) => `${keys[0]}=${current}`).join('&');

/** All that can be chosen on the page, also what the panel leaves out just now. */
const everyGroup = (choices, sections, looks) => [...Object.values(looks), ...sections.flatMap((section) => sectionGroups(choices, section, looks, sections))];

/** What a look asks for that isn't there (any more): [{ key, name, group? }], the group where only the design is gone. */
const goneOf = (set, groups) =>
  Object.entries(asksOf(set))
    .map(([key, name]) => ({ key, name, group: groups.find(({ keys }) => keys.includes(key)) }))
    .filter(({ name, group }) => !group?.options.some((o) => o.name === name));

const begins = (word, how) => word.charAt(0)[how]() + word.slice(1);

/** What is said of a look of the owner's own: what it changes, in the panel's words, and what of it is gone. panel: the panel's lines with that look on the page */
function sentenceOf(panel, gone) {
  const rows = panel.flatMap((part) => part.rows);
  const changed = rows.filter(({ group }) => group.current !== group.own).map(({ name, group }) => `${begins(name, 'toLowerCase')} ${group.options.find((o) => o.name === group.current).label}`);
  const lost = gone.map(({ key, name, group }) => {
    const part = rows.find((row) => row.group.key === group?.key)?.name ?? key;
    return group ? `“${name}” for ${begins(part, 'toLowerCase')} isn’t there any more: the page’s own stands there.` : `The part “${key}” isn’t there any more.`;
  });
  return [changed.length && `${begins(changed.join(', '), 'toUpperCase')}.`, ...lost].filter(Boolean).join(' ');
}

/** The choices that make the page what it is now, as an address has them. */
function asksNow(groups, choices) {
  const asks = new URLSearchParams();
  for (const { keys, current, own, options } of groups) {
    if (keys.length === 1 && current === own) continue;
    for (const key of keys) if (options.some(({ name }) => name === choices.get(key))) asks.set(key, choices.get(key));
  }
  return asks.toString();
}

/**
 * The panel's first line, the page's ready looks (readySets.js) and the owner's own (savedLooks.js). One is on when the page shows just what it
 * asks for, however the address says it; with a mix of one's own none is, and that can be kept.
 * panel: the panel's other lines, as panelRows gives them;  page: { theme, marks }: the page's own look
 */
export function setRow(panel, choices, sections, page) {
  const all = groupsIn(panel);
  const now = shownBy(all);
  const asked = setAsked(window.location)?.name;
  const options = [{ name: OWN, title: 'The page as it is', asks: '' }, ...setsAt(window.location.pathname)].map((set) => {
    const asks = new URLSearchParams(set.asks);
    const looks = pageGroups(asks, page);
    const own = panelRows(asks, sections, looks);
    return {
      name: set.name,
      label: set.title,
      about: set.isYours ? sentenceOf(own, goneOf(set, everyGroup(asks, sections, looks))) : set.about,
      look: set,
      isOn: shownBy(groupsIn(own)) === now,
    };
  });
  // Two may look the same: then it is the one that is asked for
  const on = options.find(({ name, isOn }) => isOn && name === asked) ?? options.find(({ isOn }) => isOn);
  return {
    name: NAME,
    about: 'Several choices kept together. Each can still be changed by itself.',
    opens: Looks,
    at: () => null,
    group: {
      label: NAME,
      key: 'set',
      keys: ['set'],
      own: OWN,
      current: on?.name,
      options,
      // What can be kept: a mix of one's own
      asks: on ? undefined : asksNow(all, choices),
      // It takes the place of all that was chosen
      changes: (name) => ({ ...Object.fromEntries(all.flatMap((g) => g.keys).map((key) => [key, null])), set: name || null }),
    },
  };
}

/** Says in the console which ready looks name a part or a design that isn't there (any more), or that the address asks for one that isn't. */
export function tellMistakes(choices, sections, looks) {
  const sets = setsAt(window.location.pathname);
  const groups = everyGroup(choices, sections, looks);
  const tell = (what, file = 'src/studies/looks/readySets.js') => console.warn(`Ready looks (${file}): ${what}`);
  for (const set of sets) {
    for (const { key, name, group } of goneOf(set, groups)) {
      const why = group ? `“${key}” has no design “${name}”. The page’s own stands there. There are: ${group.options.map((o) => o.name).join(', ')}.` : `this page has no part “${key}”.`;
      tell(`“${set.name}” asks for ${key}=${name}, but ${why}`, set.isYours ? 'tasks/looks.json' : undefined);
    }
  }
  const asked = new URLSearchParams(window.location.search).get('set');
  if (asked && !setAsked(window.location)) tell(`the address asks for “${asked}”, but there ${sets.length ? `are only: ${sets.map(({ name }) => name).join(', ')}` : 'is none on this page'}.`);
}
