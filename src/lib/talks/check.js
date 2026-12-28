import { ENGLISH_SHARE, HINDI_LETTERS_LINES, englishInHindiLetters, hindiLettersLines } from './scriptShare.js';
import { lengthToSeconds, secondsToLength } from './length.js';
import { didYouMean } from './didYouMean.js';
import { lineWords } from './saidLine.js';

/* What no one file can say about itself: whether its topics exist, whether another file has the
   same film, whether a transcript has its talk. Each returns the mistakes found, as a list of
   sentences that begin with the file, so that an editor gets all of them at once. */

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TAXONOMY = 'content/site/taxonomy.yaml';

/** A subject written as its name or as one of the everyday words that lead to it ("Heart & Love", "krodh"):
    ' "heart-love" is the key of the tag called Heart & Love: write that.', or nothing. */
function keyOf(wrong, list, what) {
  const lower = wrong.trim().toLowerCase();
  const found = list.find((s) => s.name.toLowerCase() === lower) ?? list.find((s) => (s.also ?? []).some((word) => word.toLowerCase() === lower));
  return found ? ` Write its key, "${found.key}", the one of the ${what} called ${found.name}.` : '';
}

/** What to write instead of a YouTube address where a talk's file is meant: the talk that has that film, if there is one. */
function nameOfFilm(wrong, byFilm) {
  const film = /(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})|^([\w-]{11})$/.exec(wrong);
  const slug = film && byFilm.get(film[1] ?? film[2]);
  return slug ? ` That film is the talk "${slug}": write that.` : /youtu|\//.test(wrong) ? ' That is a YouTube address; write the name of the talk\'s file instead.' : '';
}

/** The taxonomy file, against itself. */
export function checkTaxonomy({ topics, tags }) {
  const problems = [];
  const said = (what) => problems.push(`${TAXONOMY}, ${what}`);
  const tagKeys = tags.map((t) => t.key);
  for (const [list, what] of [[topics, 'topic'], [tags, 'tag']]) {
    const seen = new Set();
    for (const { key } of list) {
      if (seen.has(key)) said(`two ${what}s have key: ${key}. A key is one ${what}'s`);
      seen.add(key);
    }
  }
  // Each has its own page, /talks/on/<key>
  for (const { key } of topics) if (tagKeys.includes(key)) said(`the topic and the tag "${key}" have the same key, and would have the same page, /talks/on/${key}. Give one of them another`);
  for (const topic of topics) {
    for (const tag of topic.tags) {
      if (!tagKeys.includes(tag)) said(`the topic "${topic.key}" lists the tag "${tag}", which is not under tags.${didYouMean(tag, tagKeys)}`);
    }
  }
  const filed = new Set(topics.flatMap((t) => t.tags));
  for (const tag of tagKeys) if (!filed.has(tag)) said(`the tag "${tag}" is under no topic. List it in the tags of one`);
  return problems;
}

/** Subjects named in content/site/talks.yaml, against the taxonomy. list: under which name they stand there */
export function checkFirst(first, { topics, tags }, list = 'first') {
  const keys = [...topics, ...tags].map((t) => t.key);
  return first.filter((key) => !keys.includes(key)).map((key) => `content/site/talks.yaml, ${list}: "${key}" is no topic and no tag.${didYouMean(key, keys)} They are in ${TAXONOMY}`);
}

/** What a talk's file and an article's have alike: a name that is an address, and topics and tags there are.
    said: takes each mistake. like: a name as it should be */
export function checkFiled({ id, data }, taxonomy, said, like) {
  if (!SLUG.test(id) || id.length > 80) said(`its name is its address: small letters, numbers and dashes, like "${like}"`);
  const topicKeys = taxonomy.topics.map((t) => t.key);
  const tagKeys = taxonomy.tags.map((t) => t.key);
  for (const topic of data.topics) {
    if (topicKeys.includes(topic)) continue;
    const tagInstead = tagKeys.includes(topic) ? ` "${topic}" is a tag: it goes under tags.` : keyOf(topic, taxonomy.topics, 'topic') || didYouMean(topic, topicKeys);
    said(`topics: "${topic}" is not a topic.${tagInstead} The topics are in ${TAXONOMY}`);
  }
  for (const tag of data.tags) {
    if (tagKeys.includes(tag)) continue;
    const topicInstead = topicKeys.includes(tag) ? ` "${tag}" is a topic: it goes under topics.` : keyOf(tag, taxonomy.tags, 'tag') || didYouMean(tag, tagKeys);
    said(`tags: "${tag}" is not a tag.${topicInstead} The tags are in ${TAXONOMY}`);
  }
}

/**
 * The talks, against the taxonomy and each other.
 * talks:     [{ id (the file's name), data }]
 */
export function checkTalks({ talks, taxonomy }) {
  const problems = [];
  const films = new Map();
  const lengths = new Map(talks.map(({ id, data }) => [id, lengthToSeconds(data.length)]));
  const names = [...lengths.keys()];
  const byFilm = new Map(talks.map(({ id, data }) => [data.youtube, id]));
  for (const { id, data } of talks) {
    const said = (what) => problems.push(`content/talks/${id}.yaml, ${what}`);
    checkFiled({ id, data }, taxonomy, said, 'the-mask-has-become-your-identity');

    if (films.has(data.youtube)) said(`has the film ${data.youtube}, and so has content/talks/${films.get(data.youtube)}.yaml. A film is one talk`);
    else films.set(data.youtube, id);

    for (const [field, named] of [['related', data.related ?? []], ['fullTalk', data.fullTalk ? [data.fullTalk.talk] : []], ['copyOf', data.copyOf ? [data.copyOf] : []]]) {
      for (const name of named) {
        if (name === id) said(`${field}: names this talk itself`);
        else if (!lengths.has(name)) said(`${field}: there is no talk "${name}".${nameOfFilm(name, byFilm) || didYouMean(name, names)} It is the name of a file in content/talks, without .yaml`);
      }
    }
    if (data.fullTalk?.to > lengths.get(data.fullTalk?.talk)) said(`fullTalk: ends at ${secondsToLength(data.fullTalk.to)}, after the end of "${data.fullTalk.talk}" (${secondsToLength(lengths.get(data.fullTalk.talk))})`);
  }
  return problems;
}

/** "slug" or "slug.en" or "slug.hi": the talk a transcript's file belongs to, and a language it names, if it does. */
export function transcriptName(id) {
  const m = /^(.+)\.(en|hi)$/.exec(id);
  return m ? { talk: m[1], language: m[2] } : { talk: id, language: null };
}

const LANGUAGE_NAME = { hi: 'Hindi', en: 'English' };

/**
 * The transcripts, against the talks they belong to. A talk's own is <slug>.yaml, in the language
 * it is spoken in; one in the other language is <slug>.en.yaml or <slug>.hi.yaml.
 * transcripts: [{ id, data }];  talks: [{ id, data }]
 */
export function checkTranscripts({ transcripts, talks }) {
  const problems = [];
  const talkOf = new Map(talks.map(({ id, data }) => [id, data]));
  for (const { id, data } of transcripts) {
    const said = (what) => problems.push(`content/transcripts/${id}.yaml, ${what}`);
    const name = transcriptName(id);
    const talk = talkOf.get(name.talk);
    if (!talk) {
      said(`has no talk: there is no content/talks/${name.talk}.yaml. A transcript has the name of its talk.${didYouMean(name.talk, [...talkOf.keys()])}`);
      continue;
    }
    const language = name.language ?? talk.language;
    if (name.language === talk.language) {
      said(`is named for ${LANGUAGE_NAME[name.language]}, which is the language of the talk. The talk's own transcript is content/transcripts/${name.talk}.yaml, without ".${name.language}"`);
      continue;
    }
    if (data.language !== language) {
      said(`is in ${LANGUAGE_NAME[data.language]}, and its name says ${LANGUAGE_NAME[language]}. One of them has the wrong language`);
    }
    if (data.state === 'off') continue;
    const { share } = englishInHindiLetters(data.lines.map(lineWords).join(' '));
    if ((share !== null && share > ENGLISH_SHARE) || (data.language === 'en' && hindiLettersLines(data.lines.map(lineWords)) > HINDI_LETTERS_LINES)) {
      said('is English speech written in Hindi letters, which nobody can read as it stands. Make it state: off, or put English captions in its place');
    }
  }
  return problems;
}

/** Stops with every mistake found, one to a line. whose: the files they are in, 'talks' or 'articles' */
export function stopFor(problems, whose = 'talks') {
  if (problems.length) throw new Error(`${problems.length === 1 ? 'A mistake' : `${problems.length} mistakes`} in the ${whose}' files:\n${problems.join('\n')}`);
}
