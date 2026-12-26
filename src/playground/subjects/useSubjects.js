import { useMemo } from 'react';
import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import page from '/content/site/talks.yaml?raw';
import { countChoices, passes } from '#lib/talks/filters.js';
import { useAllTalks } from '#sections/Talks/useTalksData.js';

export const words = parse(page);
const { topics, tags } = parse(taxonomy);
const isTopic = new Set(topics.map(({ key }) => key));
const named = new Map([...topics, ...tags].map((one) => [one.key, one]));
const PLACES = words.places.map(({ name, subjects }) => ({ key: name, name, subjects }));
const NONE = [];

/**
 * The real subjects and the real talks, as the talks page works them out (useTalksPage), without an address.
 * chosen: a subject's key, or null;  narrow: { language, length }
 * Returns
 *   talks    those on show, newest first;  every: all of them
 *   places   [{ key, name, topics: [{ key, name, isTopic, count, tags: [{ key, name, count }] }] }]
 *   all      every subject, topics before tags;  one(key): a subject;  placeOf(key): the place it stands in
 *   ways     the language and the length, for Ways
 */
export function useSubjects(chosen, narrow) {
  const every = useAllTalks() ?? NONE;
  return useMemo(() => {
    const within = { ...narrow, ...(chosen && { [isTopic.has(chosen) ? 'topic' : 'tag']: chosen }) };
    const counts = countChoices(every, topics, tags, within);
    const one = (key) => named.has(key) && { key, name: named.get(key).name, isTopic: isTopic.has(key), count: (isTopic.has(key) ? counts.topics : counts.tags)[key] };
    const places = PLACES.map(({ subjects, ...place }) => ({
      ...place,
      topics: subjects.map((key) => ({ ...one(key), tags: named.get(key).tags.map(one) })),
    }));
    const way = (key, options) => ({
      key,
      name: words.subjects[key],
      value: narrow[key],
      options: Object.entries(options).map(([value, count]) => ({ value, label: words.subjects[value], lang: value === 'hi' ? 'hi' : undefined, count })),
    });
    const { hi = 0, en = 0 } = counts.languages;
    return {
      every,
      talks: every.filter((talk) => passes(talk, within)),
      places,
      one,
      all: [...topics, ...tags].map(({ key }) => one(key)),
      placeOf: (key) => places.find((place) => place.topics.some((topic) => topic.key === key || topic.tags.some((tag) => tag.key === key)))?.key,
      ways: [way('language', { hi, en }), way('length', counts.lengths)],
    };
  }, [every, chosen, narrow]);
}
