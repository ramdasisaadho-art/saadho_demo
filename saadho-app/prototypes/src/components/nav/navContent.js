import { createContext, useContext } from 'react';
import { DEFAULT_NAV } from './navData.js';

/*
  The navigation's content, checked once and shared with every part that shows it
  (header, phone menu, bottom bar, footer). Components never import the data directly:
  they read it with useNavContent(), so when it comes from the CMS (later, fetched and
  passed to <NavContentProvider>), nothing else changes.

  normalizeNav() takes the content as an editor (or the CMS) wrote it and returns one
  dependable shape: missing pieces dropped with a warning in development, keys made
  safe to use as ids and kept unique, shortcuts pointing at real sections.
*/

/**
 * @typedef {{ label: string, href: string }} NavLink
 * @typedef {{ src: string, alt: string, position?: string, focus?: string }} NavPhoto
 *   position: how the photo is framed (CSS object-position)
 *   focus:    where its colour starts to bloom (the person's face), e.g. '56% 45%'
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
 *   tabBar: { key: string, label: string, href: string, icon: string }[],   at most 3
 *   account: NavLink[],
 *   footer: NavSection[],
 * }} NavContent
 */

/** Keys the navigation itself uses for its own levels and cards. */
const RESERVED = new Set(['account', 'signin']);
/** The bottom bar has five places: three shortcuts, then You and Menu. */
const TAB_SHORTCUTS = 3;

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
export function normalizeNav(raw = {}) {
  const used = new Set();
  const sections = (Array.isArray(raw.sections) ? raw.sections : [])
    .map((s, i) => toSection(s, used, `section ${i + 1}`))
    .filter(Boolean);
  const donate = raw.donate ? toSection({ key: 'donate', ...raw.donate }, used, 'donate') : null;
  const byKey = new Map(sections.map((s) => [s.key, s]));

  const liveSection = raw.live && byKey.get(raw.live.section);
  if (raw.live && !liveSection) warn(`live: no section "${raw.live.section}"`);
  const live = liveSection
    ? { section: liveSection.key, label: text(raw.live.label) || 'Live', href: text(raw.live.href) || liveSection.href }
    : null;

  let tabBar = (Array.isArray(raw.tabBar) ? raw.tabBar : [])
    .map((t) => {
      const s = byKey.get(t?.section);
      if (!s) warn(`tabBar: no section "${t?.section}", so its shortcut was left out`);
      return s && { key: s.key, label: text(t.label) || s.label, href: s.href, icon: text(t.icon) || s.key };
    })
    .filter(Boolean);
  if (tabBar.length > TAB_SHORTCUTS) {
    warn(`tabBar: the bar holds ${TAB_SHORTCUTS} shortcuts; the rest were left out`);
    tabBar = tabBar.slice(0, TAB_SHORTCUTS);
  }

  const account = (Array.isArray(raw.account) ? raw.account : []).map((l, i) => toLink(l, `account page ${i + 1}`)).filter(Boolean);
  const footer = (Array.isArray(raw.footer) ? raw.footer : sections.slice(0, 4).map((s) => s.key))
    .map((key) => byKey.get(key))
    .filter(Boolean);

  return Object.freeze({
    sections,
    donate,
    // Only what has pages opens a panel / level; the rest are plain links
    panels: [...sections, donate].filter((s) => s && s.items.length > 0),
    live,
    tabBar,
    account,
    footer,
  });
}

/** Until a provider supplies other content, the defaults (navData.js). */
export const NavContentContext = createContext(normalizeNav(DEFAULT_NAV));

/** The navigation content, as normalizeNav() returns it. */
export const useNavContent = () => useContext(NavContentContext);
