import { useEffect, useState } from 'react';
import { afterTransitions, onceDone } from '#lib/motion.js';
import { PLACES } from './photo.js';

/**
 * The roles by where they are done, and narrowed to a department. As that is chosen all places go by their light, and then come with what is
 * left; a place without a role isn't there.
 * lists: a ref to what holds the places
 * Returns { departments: [{ name, count }], chosen, choose(name or null), isTurning, places: [{ where, roles }] }
 */
export function useRoles(roles, lists) {
  const [chosen, choose] = useState(null);
  const [shown, setShown] = useState(null);
  const isTurning = chosen !== shown;
  useEffect(() => {
    if (!isTurning) return undefined;
    return onceDone(afterTransitions(lists.current, (t) => t.effect.target === lists.current), () => setShown(chosen));
  }, [isTurning, chosen, lists]);

  const names = [...new Set(roles.map((role) => role.department))];
  const inShown = shown ? roles.filter((role) => role.department === shown) : roles;
  return {
    departments: names.map((name) => ({ name, count: roles.filter((role) => role.department === name).length })),
    chosen,
    choose,
    isTurning,
    places: PLACES.map((where) => ({ where, roles: inShown.filter((role) => role.where === where) })).filter((place) => place.roles.length),
  };
}
