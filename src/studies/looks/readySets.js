/*
  Ready looks: several choices kept together under one name. They are the first line of a page's panel (setRow.js), and the address asks for one
  by its name alone, /study/articles/<slug>?set=ink. A choice written beside it wins (?set=ink&between=round).

  The owner keeps their own from the panel (Looks.jsx): those lie in tasks/looks.json, and are found here with the others.

  To add one, put it to its kind of page:
    name    one short word, for the address
    title   what one sees, for the panel;  about: a sentence that tells it from the others
    asks    its choices, as the address has them: every part of the page, also where it is as the page's own is today. The page's own may
            change, and a look keeps its look
  '/articles/' is every article, '/articles' only their list (kindOf).
*/
// Keep the night and its paintings still while comparing the three drawings.
const nightWith = (hand, size = 'full', frame = 'ring') =>
  `theme=nightfall&marks=leaf-gold&icons=brush&tray=ink&hero=centred&prose=shrine&diya=${hand}&diya-size=${size}&flow=scenes-photos&lotus=${hand}&flame=${hand}&marker-size=${size}&frame=${frame}&daybreak=wide&verse=chant-waves-gold&related=sheet&process=line-misty&price=named&gallery=cards-paper&faq=ask-dark&closing=linga`;

const READY_SETS = {
  '/programs/mahashivratri': [
    {
      name: 'bare',
      title: 'Ink brush · bare',
      about: 'A small diya above the words. The thread pauses for each lotus and the last flame, with no circles around them.',
      asks: nightWith('ink', 'small', 'bare'),
    },
    {
      name: 'quiet',
      title: 'Ink brush · small circles',
      about: 'The same brushwork at a smaller size, with a softer light around the lamp and the circles.',
      asks: nightWith('ink', 'small'),
    },
    {
      name: 'tiny',
      title: 'Ink brush · tiny',
      about: 'A hint of light above the words and a bare lotus about the height of a capital letter.',
      asks: nightWith('ink', 'tiny', 'bare'),
    },
    {
      name: 'ink',
      title: 'Ink brush',
      about: 'Warm ink, a few dry edges and the wave from the Saadho lettering beneath the lotus.',
      asks: nightWith('ink'),
    },
    {
      name: 'painted',
      title: 'Previous page · painted gold',
      about: 'The earlier clay lamp and the full-size lotus and sunrise flame in glowing circles.',
      asks: nightWith('brush'),
    },
    {
      name: 'reed',
      title: 'Fine brush',
      about: 'A lamp drawn in one arc. Open petals and a slender flame let the night show through.',
      asks: nightWith('reed'),
    },
    {
      name: 'wash',
      title: 'Watercolour',
      about: 'Translucent petals, a warm clay bowl and a drop of light inside the flame.',
      asks: nightWith('wash'),
    },
    {
      name: 'dawn',
      title: 'First light',
      about: 'The wick rests on the lip of the lamp. A lotus bud floats on water and the last mark is the rising sun.',
      asks: nightWith('dawn'),
    },
  ],
  '/articles/': [
    {
      name: 'mist',
      title: 'Morning mist',
      about: 'A mountain watercolour under each quotation. Short quoted phrases in clay, bold words underlined with the brush and a lotus at the end.',
      asks: 'head=petal&start=petal&quote=mist&terms=clay&bold=brush-line&underline=none&bullets=folio&numbers=folio&end=petal&letters=serif&headings=centred&between=mountains',
    },
    {
      name: 'saffron',
      title: 'Saffron',
      about: 'A broad ochre brush behind the quotations, a touch of the same colour under quoted words and a fine clay line under bold words.',
      asks: 'head=folio&start=folio&quote=saffron&terms=honey&bold=brush-line&underline=none&bullets=folio&numbers=folio&end=folio&letters=serif&headings=line&between=wash',
    },
    {
      name: 'indigo',
      title: 'Indigo',
      about: 'Quotations in cream on a sweep of evening blue. A quieter violet for short quoted phrases and brush lines under bold words.',
      asks: 'head=petal&start=folio&quote=indigo&terms=violet&bold=brush-line&underline=none&bullets=petal&numbers=folio&end=petal&letters=serif&headings=centred&between=moon',
    },
    {
      name: 'folio',
      title: 'Folio',
      about: 'A book opening with a portrait beside the title. Small leaves, gold under the figures and a clay seal by the last words.',
      asks: 'head=folio&start=folio&quote=folio&bullets=folio&numbers=folio&end=folio&letters=serif&headings=line&between=two&bold=brush-stroke&underline=none&terms=plain',
    },
    {
      name: 'petal',
      title: 'Petal',
      about: 'A photograph fading into the paper. Centred quotations, gold beads, numbers printed in clay and a lotus to close.',
      asks: 'head=petal&start=petal&quote=petal&bullets=petal&numbers=petal&end=petal&letters=serif&headings=centred&between=touches&bold=heavier&underline=none&terms=plain',
    },
    {
      name: 'white',
      title: 'White brush',
      about: 'The quotations on white strokes, one to the right and the next to the left, the small headings in the margin, and a ring of light at the end: the page as it was before Saffron.',
      asks: 'start=letter&quote=solid-alternating&terms=plain&bold=brush-stroke&underline=none&bullets=plain&numbers=plain&head=left&end=ring&headings=margin&between=dry&letters=serif',
    },
    {
      name: 'before',
      title: 'The page before',
      about: 'All in the middle and in the site’s own letters, with nothing drawn between the parts: as the articles were at first.',
      asks: 'start=plain&quote=sign&bold=heavier&underline=none&head=centred&end=edges&headings=line&between=room&letters=sans&terms=plain&bullets=plain&numbers=plain',
    },
    {
      name: 'lessons',
      title: 'Lessons at the side',
      about: 'The title and the letters of a book. Each small heading stands in the margin, beside its words, and a dry stroke of the brush between the parts.',
      asks: 'start=letter&quote=sign&bold=brush-stroke&underline=none&head=left&end=edges&headings=margin&between=dry&letters=serif&terms=plain&bullets=plain&numbers=plain',
    },
    {
      name: 'clay',
      title: 'Headings in clay',
      about: 'A small heading is the first words of its paragraph. One short stroke between the parts.',
      asks: 'start=letter&quote=sign&bold=brush-stroke&underline=none&head=left&end=edges&headings=run-in&between=stroke&letters=serif&terms=plain&bullets=plain&numbers=plain',
    },
    {
      name: 'ink',
      title: 'Dry brush',
      about: 'The same letters, but each heading has its own line, and a dry stroke of the brush stands between the parts.',
      asks: 'start=letter&quote=sign&bold=brush-stroke&underline=none&head=left&end=edges&headings=line&between=dry&letters=serif&terms=plain&bullets=plain&numbers=plain',
    },
    {
      name: 'land',
      title: 'Land and sky',
      about: 'The photo as wide as the page, headings in the middle, large quotations in clay, and the place once more at the end.',
      asks: 'start=plain&quote=clay&bold=heavier&underline=none&head=land&end=land&headings=centred&between=room&letters=sans&terms=plain&bullets=plain&numbers=plain',
    },
    {
      name: 'book',
      title: 'A small book',
      about: 'Numbered chapters, the first line of each paragraph set in, and quiet quotations.',
      asks: 'start=letter&quote=set-in&bold=heavier&underline=none&head=centred&end=edges&headings=numbered&between=room&letters=book&terms=plain&bullets=plain&numbers=plain',
    },
    {
      name: 'margin',
      title: 'Names in the margin',
      about: 'Each heading stands at the left, beside its words, and stays there while one reads them. Quotations begin there too.',
      asks: 'start=plain&quote=margin&bold=heavier&underline=none&head=margin&end=margin&headings=margin&between=margin&letters=airy&terms=plain&bullets=plain&numbers=plain',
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
