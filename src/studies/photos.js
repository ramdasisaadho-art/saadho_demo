import { parse } from 'yaml';
import list from '../../assets/images.yaml?raw';

const ABOUT = parse(list);

/**
 * A photograph that isn't in the page's own content, for a design that tries it: what it shows and how it is framed are taken from its name in
 * assets/images.yaml. picture: its file, imported. (The site makes several widths of each, lib/images.js; a study has the one file.)
 */
export function studyPhoto(name, { src, width, height }) {
  const { file, ...about } = ABOUT[name];
  return { name, ...about, src, width, height };
}
