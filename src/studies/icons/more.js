/* What only studies ask for, besides the names of the site's list (components/icons/iconSet.js): one thin line of a pen, whichever set is chosen. */

const still = () => {};

/** One line of a pen, in a square of `box`. */
const line = (box, d) => ({ art: `<g transform="scale(${32 / box})" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></g>`, move: still });

export const MORE = {
  lines: line(20, 'M3.2 5.2Q9.5 4.3 16.6 5M3.4 10.1Q9 9.3 16.4 10M3.3 15Q7 14.4 11.4 14.9'),
  widen: line(20, 'M11.6 3.3Q14.2 2.9 16.9 3.2 17.2 5.8 16.8 8.4M16.6 3.5Q14.2 5.7 11.9 8.2M8.4 16.7Q5.8 17.1 3.1 16.8 2.8 14.2 3.2 11.6M3.4 16.5Q5.8 14.3 8.1 11.8'),
};
