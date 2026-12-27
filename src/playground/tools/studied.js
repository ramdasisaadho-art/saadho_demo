import designs from '#studies/designs.js?raw';
import { PARTS, SECTIONS } from '#studies/partNames.js';
import { PIECES } from './pieces.js';
import { PAGES } from './places.js';

/*
  What is tried in the studies, as far as the playground's list says it: how many more designs of a part there are, and
  the parts of a page that have designs only there. Read from the studies' own list and from the pages, so nothing is kept twice.
*/

// The names alone: whatever draws them isn't loaded
const names = new Proxy({}, { has: () => true, get: (_, key) => (key === Symbol.unscopables ? undefined : key) });
const text = designs.slice(designs.indexOf('export const STUDIES')).replace('export const STUDIES =', '').replace(/;\s*$/, '');
const STUDIES = new Function('names', `with (names) return (${text})`)(names);

const MDX = import.meta.glob('/content/pages/**/*.mdx', { query: '?raw', import: 'default', eager: true });

/** 'talks.card': the names of its designs under study. */
const designsOf = (path) => Object.keys(path.split('.').reduce((all, key) => all?.[key], STUDIES) ?? {});

/** Where a part is studied, and how many designs of it none of its pieces has: { address, more }. */
export function studyOf(part) {
  const address = `/study${PAGES[part.page].address}`;
  if (!part.study) return { address: null, more: 0 };
  const key = part.study.split('.').at(-1);
  const taken = part.pieces.flatMap(({ uses }) => Object.values(typeof uses === 'object' ? uses : { uses }).flat()).map((used) => new URLSearchParams(used?.split('?')[1]).get(key));
  return { address, more: designsOf(part.study).filter((name) => !taken.includes(name)).length };
}

/** A page's sections as its content has them: [{ kind, design, address, at }] */
const sectionsOf = (address, isAt) =>
  Object.entries(MDX)
    .map(([file, words]) => [file.slice('/content/pages'.length, -'.mdx'.length), words])
    .filter(([page]) => page === address || isAt?.test(page))
    .sort(([a], [b]) => (b === address) - (a === address))
    .flatMap(([page, words]) =>
      [...words.matchAll(/^<([A-Z]\w+)([^>]*)/gm)]
        .map(([, tag, attrs]) => ({ kind: tag.toLowerCase(), design: attrs.match(/ design="([^"]+)"/)?.[1] }))
        .filter(({ kind }) => SECTIONS[kind])
        .map((section, i) => ({ ...section, address: `/study${page}`, at: page === address ? `#main > .page-part:nth-of-type(${i + 1})` : null })),
    );

/** What a page has under study that isn't among its parts here: [{ key, name, n, address, at }], in the page's order. */
export function onlyStudied(page, parts) {
  const { address, isAt } = PAGES[page];
  const kinds = sectionsOf(address, isAt).map(({ kind, design, ...one }) => ({ ...one, key: kind, name: SECTIONS[kind], n: new Set([...designsOf(kind), design]).size }));
  const taken = parts.map(({ study }) => study);
  const inParts = Object.entries(PARTS[page] ?? {}).flatMap(([, own]) =>
    Object.entries(own).map(([key, { name }]) => ({ key, name, n: designsOf(`${page}.${key}`).length + 1, address: `/study${address}`, at: `[data-part="${key}"]`, path: `${page}.${key}` })),
  );
  const isFirst = ({ key }, i, all) => all.findIndex((one) => one.key === key) === i;
  return [...inParts.filter(({ path }) => !taken.includes(path)), ...kinds].filter(({ n }) => n > 1).filter(isFirst);
}
