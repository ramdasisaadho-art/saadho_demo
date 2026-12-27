import { sectionGroups } from './choiceGroups.js';
import { isInSight } from './onPage.js';

/*
  What a study's panel calls each thing that can be changed, in plain words and in the page's order. The
  names in the address (?card=opens) are the designs' own; one with no name here stands under its own.
*/

/** A page's sections, by kind. */
const SECTIONS = {
  hero: 'Opening',
  satsanghero: 'Opening',
  prose: 'The invitation',
  flow: 'The night’s hours',
  verse: 'Verse',
  mantra: 'Mantra',
  list: 'What opens in you',
  steps: 'Evening steps',
  related: 'Preparation',
  process: 'Steps to join',
  gallery: 'Photographs',
  voices: 'Voices',
  schedule: 'Schedule',
  faq: 'Questions',
  closing: 'Closing words',
};

/** Goes on past the head, where what stays at hand comes. */
const past = () => window.scrollTo({ top: window.scrollY + document.querySelector('[data-part="find"]').getBoundingClientRect().bottom + 80 });
/** Searches for a word, as its address would. */
const ask = (word) => {
  const url = new URL(window.location.href);
  url.searchParams.set('q', word);
  window.history.pushState({}, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0 });
};

/*
  The parts of a section that has several (?<part>=<design>): { group: { part: name, or { name, … } } }
    about   when it is there, or what of it changes, where its name can't say it
    of      it belongs to another part's design only: { find: 'daybreak' }
    show    [what is said on the button, what brings it on the page], where it isn't always there;
            goes: showing it only scrolls, so it is shown unasked
*/
const daybreak = { find: 'daybreak' };
const PARTS = {
  talks: {
    'Top of the page': {
      find: { name: 'The whole head' },
      search: { name: 'Search field', about: 'At rest, and while typing in it.', of: daybreak },
      tags: { name: 'Subjects under it', of: daybreak },
    },
    'The list': {
      filters: { name: 'Filters', about: 'What opens when they are pressed.', of: daybreak },
      card: { name: 'Cards' },
      more: { name: 'Getting to older talks', about: 'At the list’s foot, or all along it.' },
    },
    'Once scrolled': {
      bar: { name: 'Bar at the top', show: ['Scroll past the head', past], goes: true },
    },
    'While searching': {
      found: { name: 'Search results', show: ['Search for “anger”', () => ask('anger')] },
    },
  },
  talk: {
    'This page': {
      about: { name: 'Title and what it is about', about: 'What stands under the video: before it plays, and while he speaks.' },
      read: { name: 'Reading what is said' },
      end: { name: 'When the video is over', about: 'It is seen once the video has been watched to its end.' },
      next: { name: 'After the talk' },
    },
  },
};

/** The whole page's. `at`: where it is seen, if that is one place */
const WHOLE = {
  theme: { name: 'Colours' },
  marks: { name: 'Flame and bead' },
  tray: { name: 'Card over the bottom bar', at: '.tabbar', about: 'On a narrow screen: press Programs, or another of the bar’s.' },
};

const isChoice = (group) => group.options.length > 1;
const isSeen = (el) => el.getClientRects().length > 0 && !el.closest('[inert]');

/** Where a part is: the element of the page that says so (data-part); of several, one that is in sight. */
function partAt(name) {
  const all = [...document.querySelectorAll(`[data-part="${name}"]`)].filter(isSeen);
  return all.find(isInSight) ?? all[0] ?? null;
}

function rowsOfParts({ kind, design, designs }, groups) {
  const said = PARTS[kind] ?? {};
  const now = (part) => groups.find((g) => g.part === part)?.current ?? design[part];
  const known = Object.values(said).flatMap(Object.keys);
  const others = Object.keys(designs).filter((part) => !known.includes(part));
  const all = { ...said, ...(others.length && { More: Object.fromEntries(others.map((part) => [part, { name: part }])) }) };
  return Object.entries(all).map(([title, parts]) => ({
    title,
    rows: Object.entries(parts)
      .filter(([, { of = {} }]) => Object.entries(of).every(([part, name]) => now(part) === name))
      .map(([part, about]) => ({ ...about, group: groups.find((g) => g.part === part), path: [kind, part], at: () => partAt(part) })),
  }));
}

function rowsOfSection(section, groups, isTwin) {
  const { kind, id, part } = section;
  const name = (SECTIONS[kind] ?? kind) + (isTwin && id ? ` (${id})` : '');
  return groups.filter(isChoice).map((group, i) => ({
    name: group.label === 'Design' ? name : `${name}: ${group.label.toLowerCase()}`,
    // Under the section's own line its label is enough
    short: i ? group.label : undefined,
    group,
    path: [kind],
    at: () => part,
  }));
}

/**
 * All that can be changed on a page, as the panel lists it: [{ title, rows }], a row being
 * { name, short?: under the line it belongs to, about?, group: what there is to choose (choiceGroups.js), path: where its designs are kept
 * (designs.js), at: () => its element on the page or null, show?, goes? }. What has only one choice isn't there.
 */
export function panelRows(choices, sections, looks) {
  const inOrder = sections.toSorted((a, b) => (a.part.compareDocumentPosition(b.part) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const own = { title: 'This page', rows: [] };
  const titled = [];
  for (const section of inOrder) {
    const groups = sectionGroups(choices, section, looks, sections);
    if (Array.isArray(section.designs)) own.rows.push(...rowsOfSection(section, groups, sections.filter((s) => s.kind === section.kind).length > 1));
    else titled.push(...rowsOfParts(section, groups));
  }
  const whole = Object.entries(WHOLE).map(([key, { at, ...said }]) => ({ ...said, group: looks[key], at: () => at && [...document.querySelectorAll(at)].find(isSeen) }));
  return [own, ...titled, { title: 'The whole page', rows: whole }]
    .map(({ title, rows }) => ({ title, rows: rows.filter(({ group }) => group && isChoice(group)) }))
    .filter(({ rows }) => rows.length);
}
