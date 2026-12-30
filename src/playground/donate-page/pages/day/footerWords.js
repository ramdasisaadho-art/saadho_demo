import { parse } from 'yaml';
import navigationWords from '/content/site/navigation.yaml?raw';
import footerWords from '/content/site/footer.yaml?raw';
import { navigation } from '#nav/navSchema.js';

const { sections, donate } = navigation.parse(parse(navigationWords));
const { terms, ...footer } = parse(footerWords);

/** The footer's words, as readNav (nav/readNav.js) gives them to the site's: that one can only be asked as the site is built. */
export const FOOTER = {
  ...footer,
  plain: [...sections, donate].filter(({ groups }) => !groups.length),
  columns: sections
    .filter(({ groups }) => groups.length)
    .map((section) => (section.key === terms.under ? { ...section, groups: [...section.groups, { label: terms.label, items: terms.links }] } : section)),
};
