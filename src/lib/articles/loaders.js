import { checkFiled, stopFor } from '../talks/check.js';
import { entries, files, readTaxonomy } from '../talks/loaders.js';

/** content/articles/*.yaml, their names, topics and tags checked as the talks' are. */
export function articleFiles() {
  const loader = files('articles');
  return {
    ...loader,
    async load(context) {
      await loader.load(context);
      const taxonomy = readTaxonomy();
      const problems = [];
      for (const { id, data } of entries(context)) {
        checkFiled({ id, data }, taxonomy, (what) => problems.push(`content/articles/${id}.yaml, ${what}`), 'the-art-of-listening');
      }
      stopFor(problems, 'articles');
    },
  };
}
