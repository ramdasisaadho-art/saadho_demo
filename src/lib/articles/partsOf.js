/** An article of fewer parts than this is seen through without a list of them. */
const FEWEST = 4;

/** The names of an article's parts, to go to: [{ id, name }], or nothing where they are few. headings: as Astro's render gives them. */
export function partsOf(headings) {
  const parts = headings.filter(({ depth }) => depth === 2);
  // A name that leads into its words ends in a colon there, and here into nothing
  return parts.length < FEWEST ? undefined : parts.map(({ slug, text }) => ({ id: slug, name: text.replace(/\s*:$/, '') }));
}
