import { sectionGroups } from './choiceGroups.js';
import { ICONS } from './icons/iconChoices.jsx';
import { isInSight } from './onPage.js';
import { PARTS, SECTIONS } from './partNames.js';

/*
  All that can be changed on a page, as its study's panel lists it. What each thing is called: partNames.js.
*/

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
  return visiblePart(`[data-part="${name}"]`);
}

function visiblePart(selector) {
  if (!selector) return null;
  const all = [...document.querySelectorAll(selector)].filter(isSeen);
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
export function panelRows(choices, sections, looks, icons) {
  const inOrder = sections.toSorted((a, b) => (a.part.compareDocumentPosition(b.part) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const own = { title: 'This page', rows: [] };
  const titled = [];
  for (const section of inOrder) {
    const groups = sectionGroups(choices, section, looks, sections);
    if (Array.isArray(section.designs)) own.rows.push(...rowsOfSection(section, groups, sections.filter((s) => s.kind === section.kind).length > 1));
    else titled.push(...rowsOfParts(section, groups));
  }
  const whole = Object.entries(WHOLE).map(([key, { at, ...said }]) => ({ ...said, group: looks[key], at: () => at && [...document.querySelectorAll(at)].find(isSeen) }));
  const drawings = Object.entries(icons).map(([key, group]) => {
    const { name, about, at } = ICONS[key];
    return { name, about, group, isIcon: true, at: () => visiblePart(at) };
  });
  return [own, ...titled, { title: 'Icons', rows: drawings }, { title: 'The whole page', rows: whole }]
    .map(({ title, rows }) => ({ title, rows: rows.filter(({ group }) => group && isChoice(group)) }))
    .filter(({ rows }) => rows.length);
}
