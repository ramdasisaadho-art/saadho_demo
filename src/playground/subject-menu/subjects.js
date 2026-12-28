import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import { words } from '../tools/shared/words.js';

export { words };

/** All the site's subjects: INDEX, each topic with its tags, as a head is given them. */
const { topics, tags } = parse(taxonomy);
const nameOf = new Map(tags.map(({ key, name }) => [key, name]));
export const INDEX = topics.map((topic) => ({ key: topic.key, name: topic.name, tags: topic.tags.map((key) => ({ key, name: nameOf.get(key) })) }));
