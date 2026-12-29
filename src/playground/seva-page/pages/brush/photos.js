import { parse } from 'yaml';
import images from '/assets/images.yaml?raw';

const FILES = import.meta.glob('/assets/photos/seva/*.jpg', { query: '?url', import: 'default', eager: true });
const ABOUT = parse(images);

/** A photograph of assets/images.yaml as a page has it from photoNamed() (lib/images.js), which only a page that is built can ask. On the site it is that. */
export function photo(name) {
  const { file, alt, position } = ABOUT[name];
  return { name, src: FILES[`/assets/${file}`], alt, position };
}
