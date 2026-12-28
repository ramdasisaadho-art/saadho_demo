import { readFile } from 'node:fs/promises';
import { glob } from 'astro/loaders';
import { checkFiled, stopFor } from '../talks/check.js';
import { entries, readTaxonomy } from '../talks/loaders.js';
import { plainly } from '../talks/plainly.js';
import { checkBody } from './bodyTags.js';

/**
 * content/articles/*.mdx: the front matter is the article's data (checked by its schema, and its
 * topics and tags as the talks' are), what follows is its words in Markdown (checked by bodyTags.js).
 */
export function articleFiles() {
  const loader = glob({ base: './content/articles', pattern: '*.mdx', generateId: ({ entry }) => entry.replace(/\.mdx$/, '') });
  return {
    ...loader,
    async load(context) {
      // Astro's complaints about a file are said as the other mistakes are (plainly.js)
      try {
        await loader.load(context);
      } catch (error) {
        // The front matter that is not YAML names its file in where the error stands, not in what it says
        const file = /content\/articles\/[^/]+\.mdx$/.exec(error?.loc?.file ?? '')?.[0];
        throw plainly(file && !/data does not match/.test(error.message) ? new Error(`${file} failed to parse: ${error.message}`) : error, 'articles', '.mdx');
      }
      const taxonomy = readTaxonomy();
      const problems = [];
      for (const { id, data } of entries(context)) {
        checkFiled({ id, data }, taxonomy, (what) => problems.push(`content/articles/${id}.mdx, ${what}`), 'the-art-of-listening');
      }
      stopFor(problems, 'articles');
      for (const { id, filePath } of context.store.values()) checkBody(id, await readFile(filePath, 'utf8'));
    },
  };
}
