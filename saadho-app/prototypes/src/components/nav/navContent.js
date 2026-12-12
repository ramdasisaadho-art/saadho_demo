import { createContext, useContext } from 'react';
import { DEFAULT_NAV } from './navData.js';
import { TAB_ICONS } from './tabbar/tabIcons.js';

/*
  The navigation's content, checked once and shared with every part that shows it
  (header, phone menu, bottom bar, footer). Components never import the data directly:
  they read it with useNavContent(), so when it comes from the CMS (later, fetched and
  passed to <NavContentProvider>), nothing else changes.

  normalizeNav() takes the content as an editor (or the CMS) wrote it and returns one
  dependable shape: missing pieces dropped with a warning in development, keys made
  safe to use as ids and kept unique, shortcuts pointing at real sections. References
  between parts (live, tabBar, footer) may use a section's key as the editor wrote it
  ("Meet Gurudev") or as it ends up ("meet-gurudev"); both find it.
*/

/**
 * @typedef {{ label: string, href: string }} NavLink
 * @typedef {{ src: string, alt: string, position?: string, focus?: string }} NavPhoto
 *   position: how the photo is framed (CSS object-position)
 *   focus:    where its colour starts to bloom (the person's face), e.g. '56% 45%'
 *   (A bare address is accepted too, as { src }.)
 * @typedef {{
 *   key: string,              unique, safe as an id; also what the current page matches
 *   label: string,
 *   href: string,             the section's own page (the link itself)
 *   items: NavLink[],         its pages: a panel on laptops, a level on phones
 *   footer: { hint: string, label: string, href: string } | null,   a helpful line under them
 *   photo: NavPhoto | null,   beside the pages on laptops, under them on phones
 * }} NavSection
 * @typedef {{
 *   sections: NavSection[],   header order
 *   donate: NavSection | null,
 *   panels: NavSection[],     sections, then Donate, that have pages: what opens a panel
 *                             (laptops) or a level (phones); a section without pages is a plain link
 *   live: { section: string, label: string, href: string } | null,
 *   tabBar: { key: string, label: string, href: string, icon: string | null }[],
 *                             at most 3, each section once; icon is one of the bar's brush
 *                             drawings (tabIcons.js), or null (an unknown name)
 *   account: { label: string, short: string, href: string, items: NavLink[], signOut: string },
 *                             My Sadhana Space: its name, its short name (the bottom bar),
 *                             its home, its pages, and the words on its way out
 *   signIn: { label: string, lede: string },   the way in, and the line above the form
 *   footer: NavSection[],
 * }} NavContent
 *
 * The CMS sends the same shape, except that live.section, tabBar[].section and footer[]
 * name sections by key: { live: { section, label?, href? }, tabBar: [{ section, icon,
 * label? }], footer: [key…] }.
 */

/** Keys the navigation itself uses for its own levels and cards. */
const RESERVED = new Set(['account', 'signin']);
/** The bottom bar has five places: three shortcuts, then You and Menu. */
const TAB_SHORTCUTS = 3;
/** The footer's columns when the content doesn't choose: the first few sections. */
const FOOTER_DEFAULT = 4;
/** Words the navigation can't do without, should the content leave them out. */
const FALLBACK = { live: 'Live', account: 'My Sadhana Space', short: 'You', signIn: 'Sign in', signOut: 'Sign out' };
/** Drawings a shortcut may use (You has its own place in the bar). */
const SHORTCUT_ICONS = new Set(Object.keys(TAB_ICONS).filter((name) => name !== 'you'));

const warn = (...args) => {
  if (import.meta.env?.DEV) console.warn('[nav content]', ...args);
};
const text = (v) => (typeof v === 'string' ? v.trim() : '');
const slug = (v) =>
  text(v)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

function toLink(raw, where) {
  const label = text(raw?.label);
  const href = text(raw?.href);
  if (label && href) return { label, href };
  warn(`${where}: a link needs a label and an address, so it was left out`, raw);
  return null;
}

function toPhoto(raw, where) {
  if (!raw) return null;
  if (typeof raw === 'string') raw = { src: raw };
  const src = text(raw.src);
  if (!src) {
    warn(`${where}: a photo without a src was left out`);
    return null;
  }
  return { src, alt: text(raw.alt), position: text(raw.position) || undefined, focus: text(raw.focus) || undefined };
}

function toSection(raw, used, where) {
  const label = text(raw?.label);
  const href = text(raw?.href);
  if (!label || !href) {
    warn(`${where}: a section needs a label and an address, so it was left out`, raw);
    return null;
  }
  // A key that is safe as an id and unique across everything that opens a panel
  const base = slug(raw.key) || slug(label) || 'section';
  let key = base;
  for (let n = 2; RESERVED.has(key) || used.has(key); n++) key = `${base}-${n}`;
  if (key !== raw.key) warn(`${where}: key "${raw.key ?? ''}" is used as "${key}"`);
  used.add(key);
  const items = (Array.isArray(raw.items) ? raw.items : []).map((l, i) => toLink(l, `${key} page ${i + 1}`)).filter(Boolean);
  const footer = raw.footer && toLink(raw.footer, `${key} footer`);
  return {
    key,
    label,
    href,
    items,
    footer: footer ? { hint: text(raw.footer.hint), ...footer } : null,
    photo: toPhoto(raw.photo, key),
  };
}

/** Checks and completes navigation content (see NavContent). Never throws. */
export function normalizeNav(input) {
  const raw = input && typeof input === 'object' ? input : {};
  const used = new Set();
  // Every name a section can be referred to by: its key as written, and as made safe
  // (the first section to claim a name keeps it)
  const byRef = new Map();
  const sections = [];
  (Array.isArray(raw.sections) ? raw.sections : []).forEach((r, i) => {
    const s = toSection(r, used, `section ${i + 1}`);
    if (!s) return;
    sections.push(s);
    for (const name of [s.key, text(r.key), slug(r.key)]) if (name && !byRef.has(name)) byRef.set(name, s);
  });
  const find = (ref) => byRef.get(text(ref)) ?? byRef.get(slug(ref));
  const donate = raw.donate ? toSection({ key: 'donate', ...raw.donate }, used, 'donate') : null;

  const liveSection = raw.live && find(raw.live.section);
  if (raw.live && !liveSection) warn(`live: no section "${raw.live.section}"`);
  const live = liveSection
    ? { section: liveSection.key, label: text(raw.live.label) || FALLBACK.live, href: text(raw.live.href) || liveSection.href }
    : null;

  const inBar = new Set();
  let tabBar = (Array.isArray(raw.tabBar) ? raw.tabBar : [])
    .map((t) => {
      const s = find(t?.section);
      if (!s) warn(`tabBar: no section "${t?.section}", so its shortcut was left out`);
      else if (inBar.has(s.key)) warn(`tabBar: "${s.key}" is already in the bar`);
      if (!s || inBar.has(s.key)) return null;
      inBar.add(s.key);
      const icon = text(t.icon) || s.key;
      if (!SHORTCUT_ICONS.has(icon)) warn(`tabBar: no drawing "${icon}" for "${s.key}" (one of: ${[...SHORTCUT_ICONS].join(', ')})`);
      return { key: s.key, label: text(t.label) || s.label, href: s.href, icon: SHORTCUT_ICONS.has(icon) ? icon : null };
    })
    .filter(Boolean);
  if (tabBar.length > TAB_SHORTCUTS) {
    warn(`tabBar: the bar holds ${TAB_SHORTCUTS} shortcuts; the rest were left out`);
    tabBar = tabBar.slice(0, TAB_SHORTCUTS);
  }

  const footer = Array.isArray(raw.footer)
    ? raw.footer.map((ref) => find(ref) || warn(`footer: no section "${ref}"`)).filter(Boolean)
    : sections.slice(0, FOOTER_DEFAULT);

  return Object.freeze({
    sections,
    donate,
    // Only what has pages opens a panel / level; the rest are plain links
    panels: [...sections, donate].filter((s) => s && s.items.length > 0),
    live,
    tabBar,
    account: toAccount(raw.account),
    signIn: { label: text(raw.signIn?.label) || FALLBACK.signIn, lede: text(raw.signIn?.lede) },
    footer,
  });
}

/** My Sadhana Space: missing words fall back (FALLBACK), its home to its first page. */
function toAccount(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const items = (Array.isArray(r.items) ? r.items : []).map((l, i) => toLink(l, `account page ${i + 1}`)).filter(Boolean);
  return {
    label: text(r.label) || FALLBACK.account,
    short: text(r.short) || FALLBACK.short,
    href: text(r.href) || items[0]?.href || '#',
    items,
    signOut: text(r.signOut) || FALLBACK.signOut,
  };
}

/** Until a provider supplies other content, the defaults (navData.js). */
export const NavContentContext = createContext(normalizeNav(DEFAULT_NAV));

/** The navigation content, as normalizeNav() returns it. */
export const useNavContent = () => useContext(NavContentContext);
