import { useSyncExternalStore } from 'react';
import { followers } from '#lib/followers.js';

/*
  The way a set of the studies (studies/icons/sets.js) comes in where a sign is a component (iconSet.js, SIGNS). The site's own look is in the
  sign's own file, and a built page has that and nothing of this.
*/

// Kept for the whole page: its islands come alive one by one, the footer long after the choice was made
let designs = {};
const { follow, tell } = followers();
const original = () => undefined;

export const useIconDesign = import.meta.env.DEV
  ? (name) => useSyncExternalStore(follow, () => designs[name], original)
  : original;

export function showIconDesigns(next) {
  designs = next;
  tell();
}

/** Own: how the site draws the sign `name`. In a study another set's stands in its place, given the same props. */
export function withIconDesign(Own, name) {
  if (!import.meta.env.DEV) return Own;
  return function Sign(props) {
    const Draw = useIconDesign(name) ?? Own;
    return <Draw {...props} />;
  };
}
