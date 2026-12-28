import { isZone } from '#lib/viewerZone.js';
import { SITE_TRAY } from '#nav/tabbar/trayDesign.js';
import { MARK_SET_NAMES } from './marks.js';
import { ICONS } from './icons/iconChoices.jsx';
import { drawingsFor, placesOf } from './night/icons.js';
import { DAYBREAKS, SHRINES, isShrine } from './paintings.js';
import { PRICES, hasFigure } from './process/prices.js';
import { chosen } from './study.js';
import { NO_THEME, THEMES } from './themes.js';
import { TRAYS } from './trays/trays.js';

/*
  Everything a study page lets you choose, as groups of choices: what the panel (StudyPanel) lists
  and what the page is drawn by. A group:
    label     what is chosen ('Design', 'Time zone')
    options   [{ name, label, note, preview? }]: the name in the address and how it is listed
    current   the name on show;  own: the page's own
    keys      where the address may say it, the narrowest first
    key       where a choice is written;  unsaid: the name on show without it there
    part      of a section of several parts, the one it is for
*/

const OWN = 'page’s own';

/** labels: how to list names that don't speak for themselves; note: what is said of the own one, if anything */
function group(choices, { label, keys, key = keys[0], names, own, labels = {}, previews, note = OWN }) {
  const read = (from) => from.reduceRight((below, k) => chosen(choices, k, names, below), own);
  return {
    label,
    keys,
    key,
    own,
    current: read(keys),
    unsaid: read(keys.slice(keys.indexOf(key) + 1)),
    options: names.map((name) => ({ name, label: labels[name] ?? name, note: name === own ? note : null, preview: previews?.[name] })),
  };
}

/** Where the reader may be, for the schedule; ?tz= takes any other zone too (?tz=Asia/Tokyo). */
export const OWN_ZONE = 'own';
const ZONES = {
  [OWN_ZONE]: 'where you are',
  'Asia/Kolkata': 'India',
  'America/New_York': 'New York',
  'Europe/London': 'London',
  'Australia/Sydney': 'Sydney',
};

/**
 * What is chosen once for the whole page, by its key in the address. The first three are the
 * whole page's; the others are listed with the section they show in (sectionGroups).
 * page: { theme, marks }: the page's own look
 */
export function pageGroups(choices, page) {
  const one = (key, label, names, own, more) => group(choices, { label, keys: [key], names, own, ...more });
  const zone = choices.get('tz');
  return {
    theme: page.theme ? one('theme', 'Theme', THEMES, page.theme) : one('theme', 'Theme', [NO_THEME, ...THEMES], NO_THEME, { labels: { [NO_THEME]: 'the site’s' } }),
    marks: one('marks', 'Marks', MARK_SET_NAMES, page.marks),
    tray: one('tray', 'Bar card', TRAYS, SITE_TRAY.name),
    // The passage over Ardhanarishvara, over the Shivalinga instead
    shrine: one('shrine', 'Painting', SHRINES, SHRINES[0]),
    // How the night's flow ends
    daybreak: one('daybreak', 'Daybreak', DAYBREAKS, DAYBREAKS[0]),
    // How a step's figure, the contribution's amount, is set
    price: one('price', 'Price', PRICES, PRICES[0]),
    tz: one('tz', 'Time zone', [...new Set([...Object.keys(ZONES), ...(isZone(zone) ? [zone] : [])])], OWN_ZONE, { labels: ZONES, note: null }),
  };
}

const DRAWN = { diya: 'Diya', lotus: 'Lotus', flame: 'Flame' };

/** The icon sets can be combined. A page with no talks still has its controls and footer. */
export function iconGroups(choices, sections) {
  const talk = sections.find(({ kind }) => kind === 'talk')?.content;
  const list = sections.some(({ kind }) => kind === 'talks');
  const keys = ['icons'];
  if (talk || list) {
    keys.push('video');
    if (list || talk.said?.length) keys.push('reader');
    keys.push('share');
    if (list || talk.talk.questions?.length || talk.forNext?.asked?.length) keys.push('questions');
    if (talk?.ask) keys.push('invitation');
    if (list) keys.push('autoload');
  }
  keys.push('social');
  return Object.fromEntries(keys.map((key) => {
    const { name, options, own: [own, itsName] = ['site', 'Current'] } = ICONS[key];
    const labels = { [own]: itsName, ...Object.fromEntries(Object.entries(options).map(([id, [label]]) => [id, label])) };
    const keys = key === 'reader' ? [key, 'read'] : [key];
    return [key, group(choices, { label: name, keys, names: Object.keys(labels), labels, own })];
  }));
}

/**
 * What can be tried on one section: its designs first, then whatever else shows in it. Of one of several
 * parts, whose designs are given by part, the designs of each (?card=opens).
 * section:  as the page's sections are kept (study.js)
 * page:     the page's groups (pageGroups)
 * sections: all of the page's, since a choice made on one of two of a kind is that one's alone
 */
export function sectionGroups(choices, section, page, sections) {
  const { kind, id, design, designs, content } = section;
  if (!Array.isArray(designs)) {
    return Object.entries(designs).map(([part, names]) => ({ part, ...group(choices, { label: 'Design', keys: [part], names, own: design[part] }) }));
  }
  const mine = `${kind}.${id}`;
  const alone = sections.filter((s) => s.kind === kind).length < 2 && !choices.has(mine);
  return [
    group(choices, { label: 'Design', keys: [mine, kind], key: alone || !id ? kind : mine, names: designs, own: design }),
    isShrine(content) && page.shrine,
    // The small drawings on the night: the section's content says which are its own
    ...placesOf(kind, content).map((place) => group(choices, { label: DRAWN[place], keys: [place], ...drawingsFor(place, content) })),
    kind === 'flow' && content.backdrop && page.daybreak,
    kind === 'process' && hasFigure(content) && page.price,
    kind === 'schedule' && page.tz,
  ].filter(Boolean);
}
