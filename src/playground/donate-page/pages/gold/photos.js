import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob('/assets/photos/{,seva/,glimpses/}*.{jpg,webp}', { query: '?url', import: 'default', eager: true });

/** A photograph by its name in assets/images.yaml, as <Photo> takes it. position: how it is cut here (object-position). */
export const photo = (name, position = ABOUT[name].position) => {
  const { file, alt, width, height } = ABOUT[name];
  return { name, src: FILES[`/assets/${file}`], alt, position, width, height };
};
