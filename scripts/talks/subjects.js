import { isSmall, stem, wordsOf } from '../../src/lib/talks/words.js';

/* A guess at a talk's subjects, for a person to look over: which topics and tags of
   content/site/taxonomy.yaml its words point at. Each tag is known by its name (counted more) and by
   the everyday words under `also` there; a topic by its name and by the tags under it. A word found
   in the title counts most, in the description and questions less, and in what is said least, and
   only the first few times. It is a count of words, not an understanding: that is why it is only a
   suggestion. */

const WORTH = { title: 10, told: 4, said: 0.6 };
const SAID_AT_MOST = 6; // times a word counts in what is said
const SAID_PER_SUBJECT = 8; // and the most that what is said may give one subject
const NAME = 1.5; // a name is a surer sign than an everyday word
const TOPIC_BEST_TAG = 0.8;
const TOPIC_OTHER_TAGS = 0.2;
const SECOND_TOPIC = { least: 6, of: 0.6 };
const MORE_TAGS = { least: 4, of: 0.5 };
const MAX_TOPICS = 2;
const MAX_TAGS = 3;

/** Map of each word's stem → { times it is in the text, the word as first met }, without the small words. */
function counted(text) {
  const counts = new Map();
  for (const { word } of wordsOf(String(text ?? ''))) {
    if (isSmall(word) || (word.length < 2 && !/[\u0900-\u097f]/.test(word))) continue;
    const root = stem(word);
    const seen = counts.get(root);
    counts.set(root, { times: (seen?.times ?? 0) + 1, word: seen?.word ?? word });
  }
  return counts;
}

/** The stems of some names and words, each once, with what each is worth. */
function known(names, worth) {
  const stems = new Map();
  for (const root of [...counted(names.join(' ')).keys()]) stems.set(root, worth);
  return stems;
}

/** { score, why }: what a subject's words come to in the three places, and where they were found. */
function judge(words, places) {
  let score = 0;
  let said = 0;
  const why = [];
  for (const [root, worth] of words) {
    const found = [];
    if (places.title.has(root)) { score += worth * WORTH.title; found.push('the title'); }
    if (places.told.has(root)) { score += worth * WORTH.told; found.push('the description'); }
    const times = places.said.get(root)?.times ?? 0;
    if (times) { said += worth * WORTH.said * Math.min(times, SAID_AT_MOST); found.push(`the talk, ${times}×`); }
    const word = (places.title.get(root) ?? places.told.get(root) ?? places.said.get(root))?.word;
    if (found.length) why.push({ word, found });
  }
  return { score: score + Math.min(said, SAID_PER_SUBJECT), why };
}

/** "ego (the title, the talk 5×), pride (the description)": what the guess rests on. */
export const because = (why) => why.filter((one, i) => why.findIndex((other) => other.word === one.word) === i).slice(0, 3).map(({ word, found }) => `"${word}" in ${found.join(' and ')}`).join('; ');

/**
 * subjects: from readSubjects; counts: Map of key → how many talks have it (to settle a tie);
 * title, told (the description and questions), said (what the captions say): texts.
 * Returns { topics, tags, near, placeholder }: the suggested ones, [{ key, name, score, why }],
 * the next best of each, and whether no word pointed at anything (then the most used are given,
 * only so that the file is whole).
 */
export function suggestSubjects({ subjects, counts = new Map(), title, told = '', said = '' }) {
  const places = { title: counted(title), told: counted(told), said: counted(said) };
  const prior = (key) => Math.log1p(counts.get(key) ?? 0) * 0.01;

  const tags = subjects.tags.map((tag) => {
    const words = new Map([...known(tag.also, 1), ...known([tag.name], NAME)]);
    const { score, why } = judge(words, places);
    return { key: tag.key, name: tag.name, score, why };
  });
  const tagOf = new Map(tags.map((tag) => [tag.key, tag]));
  const topics = subjects.topics.map((topic) => {
    const own = judge(known([topic.name], NAME), places);
    const under = topic.tags.map((key) => tagOf.get(key)).filter(Boolean).sort((a, b) => b.score - a.score);
    const [best, ...rest] = under;
    const score = own.score + TOPIC_BEST_TAG * (best?.score ?? 0) + TOPIC_OTHER_TAGS * rest.reduce((sum, tag) => sum + tag.score, 0);
    return { key: topic.key, name: topic.name, score, why: [...own.why, ...(best?.why ?? [])] };
  });

  const ranked = (list) => [...list].sort((a, b) => b.score + prior(b.key) - (a.score + prior(a.key)));
  const rankedTopics = ranked(topics);
  const rankedTags = ranked(tags);
  const placeholder = !(rankedTopics[0]?.score > 0 && rankedTags[0]?.score > 0);
  const pick = (list, max, rule) => list.filter((item, i) => i === 0 || (i < max && item.score >= rule.least && item.score >= list[0].score * rule.of));
  const chosenTopics = pick(rankedTopics, MAX_TOPICS, SECOND_TOPIC);
  const chosenTags = pick(rankedTags, MAX_TAGS, MORE_TAGS);
  const chosen = new Set([...chosenTopics, ...chosenTags].map((item) => item.key));
  const near = { topics: rankedTopics.filter((t) => !chosen.has(t.key) && t.score > 0).slice(0, 3), tags: rankedTags.filter((t) => !chosen.has(t.key) && t.score > 0).slice(0, 5) };
  return { topics: chosenTopics, tags: chosenTags, near, placeholder };
}
