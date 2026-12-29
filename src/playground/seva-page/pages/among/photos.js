import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';
import rolesWords from '/content/site/roles.yaml?raw';
import page from '/content/pages/seva.mdx?raw';

const FILES = import.meta.glob(
  [
    '/assets/photos/seva/*.{jpg,webp}',
    '/assets/photos/{flow/kirtan,glimpses/seekers}.jpg',
    '/assets/photos/{garden-satsang,ashram-courtyard,satsang-hero,books-by-lamplight,ashram-hall,nav-programs,nav-teachings,gurudev-folded-hands}.jpg',
  ],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it: { name, position?, positionNarrow? }, framed as the content says, as
 * photoFramed (lib/images.js) hands it to the site's sections. That makes several widths of it; the playground draws in the browser, and has the one file.
 */
export function photoOf({ name, position, positionNarrow }) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, ...about, src, width, height, position: position ?? about.position, positionNarrow: positionNarrow ?? position ?? about.positionNarrow, whole: about.position };
}

const given = (tag) => Object.fromEntries([...tag.matchAll(/(\w+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));

/** What the site's page gives a section, and the small tags of one kind in it, by their attributes: { attrs, tags: [{ name, position }, …] }. */
export function sectionOf(kind, small) {
  const [, attrs, inside] = page.match(new RegExp(`<${kind}([^>]*)>([\\s\\S]*?)</${kind}>`));
  return { attrs: given(attrs), tags: [...inside.matchAll(new RegExp(`<${small} [^>]*>`, 'g'))].map(([tag]) => given(tag)) };
}

const { where, instead, ...small } = parse(rolesWords);
/** The small words of the roles, and the photographs among them, as content/site/roles.yaml has them. */
export const ROLES_WALL = {
  words: small,
  places: Object.fromEntries(Object.entries(where).map(([key, { name, among, beside }]) => [key, { name, among: among.map(photoOf), beside: photoOf(beside) }])),
  instead: photoOf(instead),
};
