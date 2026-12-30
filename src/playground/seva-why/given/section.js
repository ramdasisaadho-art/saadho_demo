import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';
import page from '/content/pages/seva.mdx?raw';

const FILES = import.meta.glob(['/assets/photos/seva/*.{jpg,webp}', '/assets/articles/profound-life-lessons-i-learnt-from-the-ocean.jpg'], { eager: true, import: 'default' });
const ABOUT = parse(list);

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it, framed as an idea asks: photoOf('seva-circle', { position: '50% 40%' }). The site makes
 * several widths of each (lib/images.js); the playground draws in the browser, and has the one file.
 */
export function photoOf(name, { position, positionNarrow } = {}) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, ...about, src, width, height, position: position ?? about.position, positionNarrow: positionNarrow ?? position ?? about.positionNarrow ?? about.position };
}

const attrsOf = (tag) => Object.fromEntries([...tag.matchAll(/(\w+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
const wordsOf = (name) => page.match(new RegExp(`^${name}: (.+)$`, 'm'))[1];

const [, attrs, inside] = page.match(/<AmongHero([^>]*)>([\s\S]*?)<\/AmongHero>/);
const blocks = inside.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
const [lede, ...text] = blocks.filter((block) => !/^[#<]/.test(block));
const { eyebrow, eyebrowHindi, photo, position, positionNarrow, zoom, keeps } = attrsOf(attrs);
const [wide, ...wall] = blocks.filter((block) => block.startsWith('<Photo')).map(attrsOf).map(({ name, ...framed }) => photoOf(name, framed)).reverse();

/** The page's opening as its page has it, content/pages/seva.mdx, in the form its own component takes it (sections/AmongHero/among-hero.js reads it for the site). */
export const HERO = {
  title: wordsOf('title'),
  eyebrow,
  eyebrowHindi,
  lede,
  cta: { label: wordsOf('  label'), href: '#roles' },
  photo: { ...photoOf(photo, { position, positionNarrow }), whole: ABOUT[photo].position },
  zoom: Number(zoom),
  keeps,
  why: { title: blocks.find((block) => block.startsWith('## ')).slice(3), text },
  wall: wall.reverse(),
  wide,
};

/** What an idea is given: two, the second paragraph;  last, the last sentence;  wide, the photograph the page has there now. */
export const PART = { two: text[1], last: text[2], wide };
