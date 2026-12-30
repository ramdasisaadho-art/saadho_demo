import { APPLY } from './apply.js';

/**
 * What the site gives the section of the open roles (src/sections/Roles/roles.js, `read`), made of the playground's words and roles: so a page here draws
 * a design of that section, <RolesCards {...rolesSection(words.roles, roles)} />, from the one place where it is kept (src/studies/roles, src/sections/Roles).
 * words: the page's `words.roles` (words.js);  roles: the list the page is given
 * The places have only their names, and there is no `instead`: these designs have no photographs among the roles.
 */
export function rolesSection({ eyebrow, heading, intro, filters, card, list, detail, where }, roles) {
  return {
    id: 'roles',
    eyebrow,
    title: heading,
    intro,
    roles,
    words: { filters, card, list, detail },
    places: Object.fromEntries(Object.entries(where).map(([key, name]) => [key, { name }])),
    form: APPLY,
  };
}
