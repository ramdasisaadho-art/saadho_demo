import { splitDescription } from './description.js';
import { languageOf } from './language.js';
import { splitTitle } from './title.js';

/* What a film's title, description and facts make of a talk's file: the one place that both the
   spreadsheet's import and `add.js` say it, so that a talk made either way looks the same. */

/**
 * { data, language } for a film.
 *   title, description: as YouTube or the sheet has them
 *   code:   YouTube's word for the language ("hi", "en-IN"), if it gave one
 *   share:  how English the Hindi-letter captions are (language.js captionShare), if there are any
 */
export function talkOfVideo({ youtube, title: whole, description, published, length, code, share, topics, tags }) {
  const { title, subtitle } = splitTitle(whole);
  const language = languageOf({ title: whole, youtube: code, share });
  const data = { youtube, title, subtitle, published, length, language: language.language, topics, tags, ...splitDescription(description) };
  return { data, language };
}
