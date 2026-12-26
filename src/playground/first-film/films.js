import { parse } from 'yaml';
import { lengthToSeconds } from '#lib/talks/length.js';

/* Real talks that may come first one day, each hard in its own way, as the talks' page has them (lib/talks/load.js). */
const FILES = import.meta.glob(
  [
    '/content/talks/the-mask-has-become-your-identity.yaml',
    '/content/talks/kali-maa-ki-tasveer-ghar-mein.yaml',
    '/content/talks/bhavnaon-ka-samudra-dubane-ki-firaak-mein.yaml',
    '/content/talks/20-minutes-daily-with-sri-anish.yaml',
    '/content/talks/buddhi-ki-samajh-bhram-ka-doosra-naam.yaml',
    '/content/talks/is-navratri-asli-swaroop-ka-janm.yaml',
    '/content/talks/you-dont-need-to-escape-your-life.yaml',
  ],
  { query: '?raw', import: 'default', eager: true },
);

const of = (id) => {
  const { length, published, ...said } = parse(FILES[`/content/talks/${id}.yaml`]);
  return { ...said, id, seconds: lengthToSeconds(length), published: String(published instanceof Date ? published.toISOString() : published).slice(0, 10) };
};

export const FILMS = {
  newest: of('the-mask-has-become-your-identity'),
  hindi: of('kali-maa-ki-tasveer-ghar-mein'),
  longTitle: of('bhavnaon-ka-samudra-dubane-ki-firaak-mein'),
  noQuestions: of('20-minutes-daily-with-sri-anish'),
  longSummary: of('buddhi-ki-samajh-bhram-ka-doosra-naam'),
  noSummary: of('is-navratri-asli-swaroop-ka-janm'),
  longQuestion: of('you-dont-need-to-escape-your-life'),
};
