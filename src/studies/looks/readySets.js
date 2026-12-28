/*
  Ready looks: several choices kept together under one name. They are the first line of a page's panel (setRow.js), and the address asks for one
  by its name alone, /study/articles/<slug>?set=ink. What it doesn't name is the page's own; a choice written beside it wins (?set=ink&between=round).

  The owner keeps their own from the panel (Looks.jsx): those lie in tasks/looks.json, and are found here with the others.

  To add one, put it to its kind of page:
    name    one short word, for the address
    title   what one sees, for the panel;  about: a sentence that tells it from the others
    asks    its choices, as the address has them
  '/articles/' is every article, '/articles' only their list (kindOf).
*/
const READY_SETS = {
  '/articles/': [
    {
      name: 'lessons',
      title: 'Lessons at the side',
      about: 'The title and the letters of a book. Each small heading stands in the margin, beside its words, and a dry stroke of the brush between the parts.',
      asks: 'start=letter&head=left&headings=margin&between=dry&letters=serif&bold=brush-stroke',
    },
    {
      name: 'clay',
      title: 'Headings in clay',
      about: 'A small heading is the first words of its paragraph. One short stroke between the parts.',
      asks: 'start=letter&head=left&headings=run-in&between=stroke&letters=serif&bold=brush-stroke',
    },
    {
      name: 'ink',
      title: 'Dry brush',
      about: 'The same letters, but each heading has its own line, and a dry stroke of the brush stands between the parts.',
      asks: 'start=letter&head=left&between=dry&letters=serif&bold=brush-stroke',
    },
    {
      name: 'land',
      title: 'Land and sky',
      about: 'The photo as wide as the page, headings in the middle, large quotations in clay, and the place once more at the end.',
      asks: 'head=land&end=land&quote=clay&headings=centred',
    },
    {
      name: 'book',
      title: 'A small book',
      about: 'Numbered chapters, the first line of each paragraph set in, and quiet quotations.',
      asks: 'letters=book&headings=numbered&quote=set-in&start=letter',
    },
    {
      name: 'margin',
      title: 'Names in the margin',
      about: 'Each heading stands at the left, beside its words, and stays there while one reads them. Quotations begin there too.',
      asks: 'head=margin&letters=airy&headings=margin&between=margin&quote=margin&end=margin',
    },
  ],
};

/** The script that puts the owner's own looks on the page, for its head: before all that asks for one (tasks/server/answer.js). */
export const LOOKS_AT = '/tasks/api/looks.js';

/** What kind of page is at this address, a study's or the page's own: '/articles/' for every article, or the page itself. A list's subjects are the list. */
export function kindOf(path) {
  const own = path.replace(/^\/study(?=\/)/, '').replace(/(.)\/$/, '$1');
  const [, list, name] = /^\/(talks|articles)\/([^/]+)/.exec(own) ?? [];
  if (!list) return own;
  return name === 'on' ? `/${list}` : `/${list}/`;
}

/** The ready looks of the page at this address, and the owner's own (`isYours`). */
export function setsAt(path) {
  const kind = kindOf(path);
  const yours = globalThis.saadhoLooks?.[kind] ?? [];
  return [...(READY_SETS[kind] ?? []), ...yours.map((look) => ({ ...look, isYours: true }))];
}

/** What a ready look asks for: { part: design }. */
export const asksOf = (set) => Object.fromEntries(new URLSearchParams(set?.asks));

/** The one of these with that name, or that had it before it was called something else. */
export const setNamed = (sets, name) => sets.find((set) => set.name === name) ?? sets.find((set) => set.was?.includes(name));

/** The ready look an address asks for by its name, if there is one. */
export const setAsked = ({ pathname, search }) => setNamed(setsAt(pathname), new URLSearchParams(search).get('set'));

/** All the choices of an address, those of its ready look among them. */
export function choicesOf(address) {
  const choices = new URLSearchParams(address.search);
  for (const [key, name] of Object.entries(asksOf(setAsked(address)))) if (!choices.has(key)) choices.set(key, name);
  return choices;
}
