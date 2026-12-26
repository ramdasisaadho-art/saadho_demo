/* A description as the sheet has it:

     One or two sentences, the summary.

     Questions in this video:
     1. A question, which may run
     over several lines.
     2. Another.

   Split into the summary and the questions. The words are the sheet's own. */

const MARKER = /\n*[ \t]*Questions in this video:[ \t]*\n?/;
const SUMMARY_AT_MOST = 500; // letters: a summary is a sentence or two
const NUMBERED = /^\d+[.)]\s+/;
// *Words*: Markdown's emphasis, which a question has no use for
const EMPHASIS = /\*([^*]+)\*/g;

// What YouTube's own description of a film has, which the sheet's does not: it is cut into parts by
// lines of "---" or "━━━", and most parts are the same on every film (an invitation, links, who Gurudev is).
const PART_BREAK = /^\s*[-━═─—_]{3,}\s*$/m;
const QUESTION_LABEL = /^\s*(?:प्रश्न|प्रश्‍न|questions?|q)\s*\d*\s*[:.\-–—]\s*/i;
const HASHTAG = /#([\p{L}\p{N}_]+)/gu;
// Hashtags that every film has
const EVERY_FILM = /^(?:gurudev|sri|shri|anish|saadho|satsang|timeless|wisdom|with|mustard|seeds)+$/i;

/** The first sentences of a text that come to no more than a summary's length; nothing if the first is longer. */
function firstSentences(text) {
  let kept = '';
  for (const sentence of text.replace(/\s+/g, ' ').trim().split(/(?<=[.?!।])\s+/)) {
    if ((kept ? `${kept} ${sentence}` : sentence).length > SUMMARY_AT_MOST) break;
    kept = kept ? `${kept} ${sentence}` : sentence;
  }
  return kept;
}

/** A description as YouTube has it, put the way the sheet has it (see above), so that splitDescription
    can read it: the parts that are only links or the same everywhere are left out; "Question: …" parts
    become the questions; of what is left, the first part is the summary: its first sentences, as many as fit. One that is
    in the sheet's way already is left as it is. */
export function fromYouTube(text) {
  const given = String(text ?? '');
  if (MARKER.test(given)) return given;
  const parts = given.split(PART_BREAK).map((part) => part.trim()).filter((part) => part && !/https?:\/\/|@\w|^(?:#\S+\s*)+$/u.test(part) && !/\babout gurudev\b/i.test(part));
  const questions = parts.filter((part) => QUESTION_LABEL.test(part)).map((part) => part.replace(QUESTION_LABEL, ''));
  const first = parts.find((part) => !QUESTION_LABEL.test(part));
  const summary = first && firstSentences(first);
  return [summary, questions.length ? `Questions in this video:\n${questions.join('\n')}` : ''].filter(Boolean).join('\n\n');
}

/** The words of a description's hashtags, apart from the ones every film has: "#EgoDeath #Humility" → "Ego Death Humility". */
export function hashtagWords(text) {
  return [...String(text ?? '').matchAll(HASHTAG)]
    .map(([, tag]) => tag)
    .filter((tag) => !EVERY_FILM.test(tag))
    .map((tag) => tag.replace(/_/g, ' ').replace(/(?<=\p{Ll})(?=\p{Lu})/gu, ' '))
    .join(' ');
}

/** { summary?, questions? } from a description; whatever isn't there is left out. */
export function splitDescription(text) {
  const [before, after] = String(text ?? '').split(MARKER, 2);
  const summary = before.replace(/\s+/g, ' ').trim();
  const questions = [];
  for (const raw of (after ?? '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (NUMBERED.test(line) || !questions.length) questions.push(line.replace(NUMBERED, '').replace(EMPHASIS, '$1'));
    else questions[questions.length - 1] += ` ${line.replace(EMPHASIS, '$1')}`;
  }
  return { ...(summary && { summary }), ...(questions.length && { questions }) };
}
