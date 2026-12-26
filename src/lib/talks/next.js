/* What comes after a talk: the talks closest to it, each with the reason why. Worked out as the site is built. */

import { say } from './tell.js';

/** He goes on: the next part of the same full talk begins this soon after the one before it, in seconds. */
const GOES_ON = 45;
/** "Shorter": by a third at least. */
const SHORTER = 2 / 3;

/** Words that say nothing of what a talk is about, in its title, its summary and its questions. */
const EMPTY = new Set(
  'the a an of to and in is it how what why we our do does you your i my for with be are can that this from on not as when by or so if at us into through who which one they their them his her he she has have had was were will would should there then than but about also any all more most some such only even just very gurudev sri anish explains explain talk talks says speaks shows answers life true real part'.split(' '),
);
const stem = (word) => word.replace(/(ing|ed|es|s)$/, '');
/** The title's count three times: they are chosen, the questions are only told. */
const wordsOf = ({ title, subtitle = '', summary = '', questions = [] }) =>
  ([title, title, title, subtitle, summary, ...questions].join(' ').toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? []).filter((w) => w.length > 2 && !EMPTY.has(w)).map(stem);

/**
 * talks:  as talksForPage gives them;  files: Map(id → what the talk's file says: summary, questions, related, fullTalk, copyOf)
 * names:  { key: a subject's name };  words: the reasons' (`next` in talks.yaml)
 * Returns { nextOf, fullTalkOf }:
 *   nextOf(id, { most = 3, fits })  the talks to come after it, the best first: [{ talk, kind, reason }]
 *       kind:   related (its file names it), goesOn (the next part of the same full talk begins where it ends), later (a
 *               part further on), or also (the same subject)
 *       reason: the finished line; null for one that was chosen and has no subject in common
 *       fits:   (talk) => whether it may be one
 *     What is chosen by hand first. Then in its own language, unless there are too few; never the same words again, nor
 *     two with the same words. A draft has others after it, and comes after none.
 *   fullTalkOf(id)  the longer talk it was cut from: { talk, parts: [{ talk, from, to }] }, the parts whose place in it is
 *     known, in its order and in seconds; or null
 */
export function nextTalks({ talks, files, names, words }) {
  const byId = new Map(talks.map((talk) => [talk.id, talk]));
  /** The talks that were cut from longer ones: Map(id → { talk, full, from, to }). */
  const cut = new Map();
  for (const talk of talks) {
    const { talk: name, from, to } = files.get(talk.id).fullTalk ?? {};
    if (byId.has(name)) cut.set(talk.id, { talk, full: byId.get(name), from, to });
  }
  const partsOf = (whole) =>
    [...cut.values()].filter(({ full, from }) => full === whole && from !== undefined).sort((a, b) => a.from - b.from).map(({ talk, from, to }) => ({ talk, from, to }));
  const pair = (a, b) => [a, b].sort().join(' ');
  const same = new Set([
    ...[...cut.values()].map(({ talk, full }) => pair(talk.id, full.id)),
    ...talks.filter(({ id }) => files.get(id).copyOf).map(({ id }) => pair(id, files.get(id).copyOf)),
  ]);
  const near = nearness(talks, files);

  const fullTalkOf = (id) => {
    const full = cut.get(id)?.full;
    return full ? { talk: full, parts: partsOf(full) } : null;
  };

  /** The part of the same full talk that comes after it. */
  function partAfter(id) {
    const parts = fullTalkOf(id)?.parts ?? [];
    const i = parts.findIndex(({ talk }) => talk.id === id);
    const after = i >= 0 && parts[i + 1];
    if (!after) return [];
    const kind = after.from - parts[i].to <= GOES_ON ? 'goesOn' : 'later';
    return [{ talk: after.talk, kind, reason: words[kind] }];
  }

  /** The subject they share, the rarest, and whether it asks for less time. */
  function subjectOf(talk, other) {
    const [key] = near.shared(talk, other);
    if (!key) return null;
    return say(other.seconds < talk.seconds * SHORTER ? words.alsoShorter : words.also, { subject: names[key] });
  }

  function nextOf(id, { most = 3, fits = () => true } = {}) {
    const talk = byId.get(id);
    const chosen = (files.get(id).related ?? []).map((name) => byId.get(name)).filter(Boolean).map((one) => ({ talk: one, kind: 'related', reason: subjectOf(talk, one) }));
    const found = talks
      .filter((one) => one !== talk && near.shared(talk, one).length)
      .map((one) => ({ talk: one, kind: 'also', near: near.of(talk, one), isOwn: one.language === talk.language }))
      .sort((a, b) => b.isOwn - a.isOwn || b.near - a.near);
    const list = [];
    for (const { talk: one, kind, reason } of [...chosen, ...partAfter(id), ...found]) {
      if (list.length === most) break;
      const isAgain = [talk, ...list.map((had) => had.talk)].some((had) => had === one || same.has(pair(had.id, one.id)));
      if (!files.get(one.id).draft && fits(one) && (!isAgain || kind === 'related')) list.push({ talk: one, kind, reason: reason ?? subjectOf(talk, one) });
    }
    return list;
  }

  return { nextOf: withoutTurningBack(nextOf, talks), fullTalkOf };
}

/** How near talks are to each other: by the subjects they share, a rare one more, and by the words written of them. */
function nearness(talks, files) {
  const rarity = (has) => Math.log(talks.length / talks.filter(has).length);
  const tags = new Map([...new Set(talks.flatMap((talk) => talk.tags))].map((key) => [key, rarity((talk) => talk.tags.includes(key))]));
  const rarest = Math.max(...tags.values());
  const said = new Map(talks.map((talk) => [talk.id, new Map()]));
  const inTalks = new Map();
  for (const talk of talks) {
    const own = said.get(talk.id);
    for (const word of wordsOf({ ...talk, ...files.get(talk.id) })) own.set(word, (own.get(word) ?? 0) + 1);
    for (const word of own.keys()) inTalks.set(word, (inTalks.get(word) ?? 0) + 1);
  }
  for (const own of said.values()) {
    for (const [word, times] of own) own.set(word, (1 + Math.log(times)) * Math.log(talks.length / inTalks.get(word)));
    const length = Math.hypot(...own.values()) || 1;
    for (const [word, weight] of own) own.set(word, weight / length);
  }
  const alike = (a, b) => [...said.get(a.id)].reduce((sum, [word, weight]) => sum + weight * (said.get(b.id).get(word) ?? 0), 0);
  const shared = (a, b) => a.tags.filter((key) => b.tags.includes(key)).sort((x, y) => tags.get(y) - tags.get(x));
  return { shared, of: (a, b) => 2 * alike(a, b) + shared(a, b).reduce((sum, key) => sum + tags.get(key), 0) / rarest };
}

/** The nearest of two talks is often each other, and one would go to and fro between them: where the first
    already leads here, the one after it goes before it. */
function withoutTurningBack(nextOf, talks) {
  const firsts = new Map();
  for (const { id } of talks) {
    const list = nextOf(id);
    const first = list.find(({ talk, kind }) => kind !== 'also' || firsts.get(talk.id) !== id) ?? list[0];
    firsts.set(id, first?.talk.id);
  }
  return (id, asked) => {
    const list = nextOf(id, asked);
    const at = list.findIndex(({ talk }) => talk.id === firsts.get(id));
    return at > 0 && list[0].kind === 'also' ? [list[at], ...list.slice(0, at), ...list.slice(at + 1)] : list;
  };
}
