import { parse } from 'yaml';
import { rolesOf } from '#sections/Roles/rolesOf.js';

/*
  The open roles, as the site has them: content/roles, a file each, whose README.md says what a role has. Its file's name is its `key` here,
  and what `intro` says after its first paragraph is `about`, a list of paragraphs (src/sections/Roles/rolesOf.js).

  ROLES is all of them; ONE_ROLE one alone; manyRoles(n) makes n by repeating them with other times, and for those in a city or online other
  places, as a page must hold once there are many. Those with `sample: true` are made up.
*/
const FILES = import.meta.glob('/content/roles/*.yaml', { query: '?raw', import: 'default', eager: true });

export const ROLES = rolesOf(Object.entries(FILES).map(([path, words]) => ({ key: path.match(/([^/]+)\.yaml$/)[1], ...parse(words) })));

/** One alone: the first that is real, or else the first. */
export const ONE_ROLE = [ROLES.find((role) => !role.sample) ?? ROLES[0]].filter(Boolean);

const PLACES = {
  ashram: ['Dharamshala, Himachal Pradesh'],
  city: ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Chennai', 'Kolkata'],
  home: ['Online, from anywhere', 'Online, in India', 'Online, in the evenings (India time)'],
};
const TIMES = ['3 hours a week', '5 hours a week', '8 hours a week', 'Weekends only', '2 weeks in June', '10 days in March 2027', '3 months, 10 hours a week', 'Full time, 6 months'];

/** n roles: ROLES again and again, each time with another place and time, and a number in its key. None, if there are none. */
export function manyRoles(n = 40) {
  if (!ROLES.length) return [];
  return Array.from({ length: n }, (_, i) => {
    const role = ROLES[i % ROLES.length];
    const round = Math.floor(i / ROLES.length);
    if (!round) return role;
    const places = PLACES[role.where];
    return { ...role, key: `${role.key}-${round + 1}`, sample: true, place: places[(i + round) % places.length], time: TIMES[(i * 3 + round) % TIMES.length] };
  });
}
