import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { glob } from 'astro/loaders';
import { parse } from 'yaml';
import { checkTalks, checkTaxonomy, checkTranscripts, stopFor } from './check.js';
import { plainly } from './plainly.js';
import { taxonomy } from './taxonomy.js';

/* The talks' files, checked against each other as they are read (the way pageFiles() does the
   pages': each file against its schema by Astro, the rest here). */

export const entries = (context) => [...context.store.values()].map(({ id, data }) => ({ id, data }));

/**
 * A loader of content/<folder>/*.yaml. The id is the file's name as it is: "slug.en" would lose its dot to the default.
 * onPage: a file that is saved with a mistake in it while the site runs is { mistake } from then on, and the page says so (roles.js). Without
 *         it Astro keeps the words the file had before, and says what is wrong in the terminal alone
 */
export const files = (folder, { onPage = false } = {}) => {
  const loader = glob({ base: `./content/${folder}`, pattern: '*.yaml', generateId: ({ entry }) => entry.replace(/\.yaml$/, '') });
  // Astro's complaints about a file are said as the other mistakes are (plainly.js)
  return {
    ...loader,
    async load(context) {
      try {
        await loader.load(onPage && context.watcher ? { ...context, logger: noting(context, folder) } : context);
      } catch (error) {
        throw plainly(error, folder);
      }
    },
  };
};

/** Astro's logger; what it is told of a file saved with a mistake stands, in plain words, in the place of what the file said. */
function noting({ logger, store, watcher }, folder) {
  const idOf = (path) => basename(path, '.yaml');
  // Of a new file that never was right Astro knows nothing, not even that it is gone
  watcher.on('unlink', (path) => {
    if (basename(dirname(path)) === folder && store.get(idOf(path))?.data.mistake) store.delete(idOf(path));
  });
  return Object.assign(Object.create(logger), {
    error(said) {
      const [, file, why] = /^Failed to reload (.+?\.yaml): ([\s\S]*)$/.exec(said) ?? [];
      const mistake = file && plainly(new Error(why), folder).message;
      logger.error(mistake ?? said);
      if (mistake) store.set({ id: idOf(file), data: { mistake } });
    },
  });
}

/** The taxonomy as its file says it, once it is known to be whole. */
export function readTaxonomy() {
  const read = taxonomy.safeParse(parse(readFileSync('./content/site/taxonomy.yaml', 'utf8')));
  if (!read.success) {
    throw new Error(`content/site/taxonomy.yaml:\n${read.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('\n')}`);
  }
  stopFor(checkTaxonomy(read.data));
  return read.data;
}

/** content/talks/*.yaml */
export function talkFiles() {
  const loader = files('talks');
  return {
    ...loader,
    async load(context) {
      await loader.load(context);
      stopFor(checkTalks({ talks: entries(context), taxonomy: readTaxonomy() }));
    },
  };
}

/** content/transcripts/*.yaml */
export function transcriptFiles() {
  const loader = files('transcripts');
  return {
    ...loader,
    async load(context) {
      await loader.load(context);
      // A transcript is judged against its talk's language, so the talks are read too
      const talks = readdirSync('./content/talks')
        .filter((f) => f.endsWith('.yaml'))
        .map((f) => ({ id: f.slice(0, -5), data: parse(readFileSync(`./content/talks/${f}`, 'utf8')) }));
      stopFor(checkTranscripts({ transcripts: entries(context), talks }));
    },
  };
}
