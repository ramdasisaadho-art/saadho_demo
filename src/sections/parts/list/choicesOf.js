/*
  What is chosen and what there is to choose, as the head and the bar say it (find/README.md). Worked out of the page's choice alone.
*/

/**
 * The topics with their tags, those that have a talk by `counts`: { topics, tags }, each by its key.
 * subject(key, under): the page's (useListPage);  open: the topic that is chosen, or whose tag is
 */
export const topicsBy = (counts, { topics, subject, open }) =>
  topics
    .filter(({ key }) => counts.topics[key])
    .map(({ key, tags }) => ({ ...subject(key), open: key === open, tags: tags.filter((tag) => counts.tags[tag]).map((tag) => subject(tag, key)) }));

/** The ways the list is narrowed that the page has, each with its choices: the language, the length. */
export function waysOf({ words, features, counts, language, length }) {
  const { hi = 0, en = 0 } = counts.languages;
  const { lang, length: hasLength } = features;
  return [lang && wayOf('language', { hi, en }, language, words), hasLength && wayOf('length', counts.lengths, length, words)].filter(Boolean);
}

function wayOf(key, options, now, { subjects, sentence }) {
  const all = Object.values(options).reduce((a, b) => a + b, 0);
  return {
    key,
    name: subjects[key],
    value: now,
    options: [
      { value: null, label: subjects.any, count: all },
      ...Object.entries(options).map(([value, count]) => ({ value, label: subjects[value], lang: value === 'hi' ? 'hi' : undefined, count })),
    ],
    said: now ? sentence[now] : null,
  };
}

/** What a search stays in, told: "Anger, English, Under 10"; null: in everything. names: the subjects', by their keys */
export function toldOf({ words, names, ways, saved, chosen, among }) {
  const told = [
    ...(saved ? [words.subjects.saved] : []),
    ...(chosen ? [chosen] : (among ?? [])).map((key) => names[key]),
    ...ways.filter(({ value }) => value).map(({ value, options }) => options.find((option) => option.value === value).label),
  ];
  return told.join(', ') || null;
}
