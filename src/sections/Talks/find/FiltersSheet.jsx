import { createPortal } from 'react-dom';
import { STACKED } from '#lib/breakpoints.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { SubjectSheet } from './SubjectSheet.jsx';
import { inPlaces } from './inPlaces.js';

/**
 * Every subject, with the language and the length at its foot, on the paper that unfolds from what was pressed.
 * On a narrow screen it is the sheet at its foot. Wider, it lies across the page: a subject to a line, its tags
 * beside it, in the order of the five places, a little room between one place and the next.
 * What it is given: README.md, "Its parts".
 */
export function FiltersSheet({ controllerRef, words, everything, saved, topics, index, among, places, ways, choose, count }) {
  const narrow = useMediaQuery(STACKED);
  return useHydrated() && createPortal(
    <SubjectSheet rows={!narrow} topics={narrow ? topics : inPlaces(index, places.map(({ keys }) => keys))} {...{ controllerRef, words, everything, saved, among, ways, choose, count }} />,
    document.body,
  );
}
