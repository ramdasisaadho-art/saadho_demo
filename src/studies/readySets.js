/*
  Ready looks: several choices kept together under one name. They are the first line of a page's panel (setRow.js), and the address asks for one
  by its name alone, /study/articles/<slug>?set=ink. What it doesn't name is the page's own; a choice written beside it wins (?set=ink&between=round).

  To keep one, add it to its kind of page:
    name    one short word, for the address
    title   what one sees, for the panel;  about: a sentence that tells it from the others
    asks    its choices, as the address has them
  A kind of page is how its address begins: '/articles/' is every article, '/articles' only their list.
*/
const READY_SETS = {
  '/articles/': [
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

/** The ready looks of the page at this address, a study's or the page's own. */
export function setsAt(path) {
  const own = path.replace(/^\/study(?=\/)/, '');
  const [, sets = []] = Object.entries(READY_SETS).find(([begins]) => (begins.endsWith('/') ? own.startsWith(begins) && own !== begins : own.replace(/\/$/, '') === begins)) ?? [];
  return sets;
}

/** What a ready look asks for: { part: design }. */
export const asksOf = (set) => Object.fromEntries(new URLSearchParams(set?.asks));

/** The ready look an address asks for by its name, if there is one. */
export const setAsked = ({ pathname, search }) => {
  const name = new URLSearchParams(search).get('set');
  return setsAt(pathname).find((set) => set.name === name);
};

/** All the choices of an address, those of its ready look among them. */
export function choicesOf(address) {
  const choices = new URLSearchParams(address.search);
  for (const [key, name] of Object.entries(asksOf(setAsked(address)))) if (!choices.has(key)) choices.set(key, name);
  return choices;
}
