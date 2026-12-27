import { useSyncExternalStore } from 'react';

// A page's drawings can appear in different islands, including a footer that hydrates
// after the choice was made. The built page always uses the original component.
let designs = {};
const listeners = new Set();
const follow = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const original = () => null;

export const useIconDesign = import.meta.env.DEV
  ? (key) => useSyncExternalStore(follow, () => designs[key], original)
  : original;

export function showIconDesigns(next) {
  designs = next;
  listeners.forEach((listener) => listener());
}

/** A study may supply a drawing for a particular use, leaving its button and behaviour intact. */
export function withIconDesign(Own, slot = ({ name }) => name) {
  if (!import.meta.env.DEV) return Own;
  return function IconOption(props) {
    const Draw = useIconDesign(slot(props)) ?? Own;
    return <Draw {...props} />;
  };
}
