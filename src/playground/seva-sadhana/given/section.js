import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';
import page from '/content/pages/seva.mdx?raw';

const FILES = import.meta.glob('/assets/photos/seva/*.{jpg,webp}', { eager: true, import: 'default' });
const ABOUT = parse(list);

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it, framed as an idea asks: photoOf('sadhana-still', { position: '40% 30%' }). The site makes
 * several widths of each (lib/images.js); the playground draws in the browser, and has the one file.
 */
export function photoOf(name, { position, positionNarrow } = {}) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, ...about, src, width, height, position: position ?? about.position, positionNarrow: positionNarrow ?? position ?? about.positionNarrow ?? about.position };
}

const attrsOf = (tag) => Object.fromEntries([...tag.matchAll(/(\w+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
const [, attrs, inside] = page.match(/<SceneSheet([^>]*)>([\s\S]*?)<\/SceneSheet>/);
const blocks = inside.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
const { name, ...framed } = attrsOf(blocks.find((block) => block.startsWith('<Photo')));

/** The section as its page has it, content/pages/seva.mdx, in the form its own component takes: { id, eyebrow, title, steps: its four paragraphs, photo }. */
export const SECTION = {
  ...attrsOf(attrs),
  title: blocks.find((block) => block.startsWith('## ')).slice(3),
  steps: blocks.filter((block) => !/^[#<]/.test(block)),
  photo: photoOf(name, framed),
};
