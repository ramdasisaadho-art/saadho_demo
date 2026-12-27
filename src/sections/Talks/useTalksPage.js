import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { placeIn, useKept } from '#components/talks/kept.js';
import { beforeStepIn, pageAddress } from '#components/talks/theater/step.js';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { fetched } from '#lib/fetched.js';
import { useMediaQuery } from '#lib/hooks.js';
import { keepPlace } from '#lib/keptPlace.js';
import { isPlainClick } from '#lib/links.js';
import { NOTHING, addressOf, readAddress, subjectOf } from '#lib/talks/address.js';
import { countChoices, passes } from '#lib/talks/filters.js';
import { say } from '#lib/talks/tell.js';
import { partOf, startAt, timesOf } from '#lib/talks/times.js';
import { useReturn } from './useReturn.js';
import { useAllTalks, useTexts } from './useTalksData.js';

/* The page's address changes under it, by this hook or by the browser's Back */
const listeners = new Set();
const follow = (tell) => {
  listeners.add(tell);
  window.addEventListener('popstate', tell);
  return () => {
    listeners.delete(tell);
    window.removeEventListener('popstate', tell);
  };
};
/** push: a step of its own, which Back undoes;  state: { topic, searching, fromBar, begun, more, newer, rested }, kept with the step
    (and what useReturn keeps there) */
function write(address, push, state) {
  const now = window.history.state;
  if (push) window.history.pushState(state, '', address);
  // The theater lies over the list, and the address is its own
  else if (now?.under) window.history.replaceState({ ...now, ...state, under: address }, '');
  else window.history.replaceState({ ...now, ...state }, '', address);
  listeners.forEach((tell) => tell());
}

/** How long the typing rests before its words are in the address, in ms: Safari lets it change only so often. */
const REST = 400;

/** What draws what is found, fetched as the search is first touched. */
export const importFound = () => import('./found/Found.jsx');

const NO_RESTS = [];

/** What a list is chosen by, as one word. */
const viewOf = ({ topic, tag, among, saved, language, length }) => JSON.stringify([tag ?? topic, among, saved, language, length]);

/** How many talks are shown at first, and how many "Show more talks" adds. */
const STEP = 12;

/** A list as long as this is gone through by hand: longer ones offer their years to go to. */
const SHORT_LIST = 24;

/* TODO(code, mid): 330 lines that do three things. Take out useStep.js: follow and write above, `where`, more, newer, rested, fromBar, what is typed, and the listeners to popstate;
   and headOf.js: `way`, `told`, the subjects (`topics` and `index` below are the same four lines with other counts: one function of the counts). What stays is the choice
   and the list, about 150 lines. No change in what it returns. */
/**
 * What is chosen on the talks page and what follows from it. The choice is the address (address.js),
 * so a link shows it and Back undoes it. The page is built with its first talks (`built`); the rest
 * are fetched as it wakes, and from then on everything is worked out here.
 *
 * Find:  the head's design, which may say that it has a place among the talks (keepsCell), and that the
 *        list has the page's whole width (wide), or stays while nothing is typed (keepsList)
 * Tags:  the head's ways to subjects, which may say that the head stays as it is with one chosen (stays)
 * Cards: the list's design, which may say how many are enough at a time (phoneStep), that it needs the
 *        texts (needsTexts), and that the newest stands as the others do (allAlike)
 * More:  the design of the way through it, which may say that it goes to a time (more/README.md)
 * Bar:   what stays at hand, which may say that the years open from it (Bar.opensYears)
 * Returns { head, list, found, context }: what the head is given (find/README.md), what the list is,
 * what the search is given (found/Found.jsx; null while nothing is searched for), and
 * what their pieces share (TalksContext).
 */
export function useTalksPage({ base, title, subject: builtOn, topics, tags, first, words, built }, { Find, Tags, Cards, More, Bar }) {
  const where = useSyncExternalStore(
    follow,
    pageAddress,
    () => `${base}${builtOn ? `/on/${builtOn}` : ''}`,
  );
  // How many "Show more talks" has added, and "Show newer talks": kept with the step, so coming back
  // finds them there
  const more = useSyncExternalStore(follow, () => window.history.state?.more ?? 0, () => 0);
  const newer = useSyncExternalStore(follow, () => window.history.state?.newer ?? 0, () => 0);
  // …and where in the list one pressed to go on
  const rested = useSyncExternalStore(follow, () => window.history.state?.rested ?? NO_RESTS, () => NO_RESTS);
  // …and that the search it stands for began in the bar that stays, deep in the list
  const fromBar = useSyncExternalStore(follow, () => Boolean(window.history.state?.fromBar), () => false);
  useReturn();
  const written = useMemo(() => {
    const [pathname, search = ''] = where.split('?');
    // A tag may be filed under two topics: the one it was met under is kept with the step
    const from = typeof window === 'undefined' ? null : window.history.state?.topic;
    return readAddress({ pathname, search }, { base, topics }, from);
  }, [where, base, topics]);
  // Words typed and not yet in the address
  const [typed, setTyped] = useState(null);
  const choice = useMemo(() => (typed ? { ...written, ...typed } : written), [written, typed]);
  useEffect(() => {
    if (!typed) return;
    const put = () => {
      write(addressOf({ ...written, ...typed }, base, window.location.search), false, { topic: written.topic });
      setTyped(null);
    };
    const rest = setTimeout(put, REST);
    // Gone into the theater of what they have just found, one comes back to them
    const stop = beforeStepIn(put);
    return () => {
      clearTimeout(rest);
      stop();
    };
  }, [typed, written, base]);
  useEffect(() => {
    const back = () => setTyped(null);
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
  const talks = useAllTalks();
  const names = useMemo(() => Object.fromEntries([...topics, ...tags].map(({ key, name }) => [key, name])), [topics, tags]);

  const kept = useKept();
  const { topic, tag, among, language, length, q, place } = choice;
  const saved = words.features.save && choice.saved;
  const only = useMemo(() => (saved ? new Set(kept.saved) : undefined), [saved, kept.saved]);
  const chosen = tag ?? topic;
  const within = useMemo(() => ({ topic, tag, among, only, language, length }), [topic, tag, among, only, language, length]);
  const counts = useMemo(() => (talks ? countChoices(talks, topics, tags, within) : built.counts), [talks, topics, tags, within, built]);
  const on = useMemo(() => talks?.filter((talk) => passes(talk, within)), [talks, within]);
  const everything = useMemo(() => (talks ? talks.filter((talk) => passes(talk, { language, length })).length : built.all), [talks, language, length, built]);

  const narrowed = Boolean(chosen || among || saved || language || length);
  const oneColumn = useMediaQuery('(max-width: 699px)');
  const step = (oneColumn && Cards.phoneStep) || STEP;
  const jumps = More.jumps || Bar.opensYears;
  const from = jumps ? choice.from : null;
  const at = on ? startAt(on, from) : 0;
  const total = on ? on.length : built.total;
  // One more where the newest takes a whole row, one fewer where the head has a place in it, so the rows
  // are whole
  const compact = useMediaQuery(NAV_COMPACT);
  const large = !narrowed && !oneColumn && !Cards.allAlike;
  const part = partOf(total, { at, step, lead: large ? 1 : Find.keepsCell && !compact ? -1 : 0, newer, older: more });
  const listed = (on ?? built.talks).slice(part.first, part.end);
  const times = useMemo(() => (jumps && on?.length > SHORT_LIST ? timesOf(on) : []), [jumps, on]);
  const texts = useTexts(built, Cards.needsTexts && listed);

  useEffect(() => {
    const now = chosen ? say(words.titleOn, { subject: names[chosen] }) : title;
    const [, study = '', site = ''] = document.title.match(/^(Study: )?.*?( · [^·]*)$/) ?? [];
    document.title = `${study}${now}${site}`;
  }, [chosen, names, words, title]);

  // That the list changes by a choice made here, and not by the browser's Back or as the page wakes (useListTurn)
  const asked = useRef(false);
  /** Makes a choice. Another subject is a step that Back undoes, and starts at the top; where the head stays
      (Tags.stays) the page keeps its place, and the list says where it begins. */
  const choose = useCallback(
    (change) => {
      const moves = ['topic', 'tag', 'among', 'saved'].some((key) => key in change);
      const next = moves ? { ...NOTHING, language, length, ...change } : { ...choice, ...change };
      setTyped(null);
      asked.current = Object.keys(change).some((key) => key !== 'q' && key !== 'place');
      // An empty search over the list is no step to come back to: the choice takes its place
      const instead = (Find.keepsList || fromBar) && moves && choice.q === '';
      // For the way back, as for a time (`begin`)
      if (moves && !instead) keepPlace(fromBar);
      write(addressOf(next, base, window.location.search), moves && !instead, { topic: next.topic, more: 0, newer: 0, rested: [], ...(instead && { searching: false, fromBar: false }) });
      // From the bar's finds the list turns first, and then begins under the header (ListOrFound)
      if (moves && !Tags.stays && !fromBar) window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [Find, Tags, choice, base, language, length, fromBar],
  );

  /** Begins the list at a time (times.js), a step that Back undoes; with none, at its newest. */
  const begin = useCallback(
    (time) => {
      const address = addressOf({ ...choice, from: time }, base, window.location.search);
      const goes = address !== window.location.pathname + window.location.search;
      if (goes) keepPlace();
      write(address, goes, { topic, more: 0, newer: 0, rested: [] });
    },
    [choice, base, topic],
  );

  /** A choice as a true link: it opens in a new tab too, and works before the script does. */
  const link = useCallback(
    (change, isOn) => ({
      href: addressOf({ ...NOTHING, language, length, ...change }, base, where.split('?')[1]),
      'aria-current': isOn ? 'true' : undefined,
      onClick: (e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        choose(change);
      },
    }),
    [choose, base, where, language, length],
  );

  const subject = useCallback(
    (key, under = topic) => {
      const change = subjectOf(topics, key, under);
      const isOn = key === chosen;
      return { key, name: names[key], change, count: (change.tag ? counts.tags : counts.topics)[key], on: isOn, link: link(change, isOn) };
    },
    [topics, names, counts, chosen, topic, link],
  );
  // Where the staying bar has room for the way through the list (StayingBar)
  const [bar, setBar] = useState(null);
  const wide = Boolean(Find.wide);
  // TODO(perf, high): with each letter typed `choice` is new, so `choose`, `link`, `subject` and this context are too, and every card in
  // the list is drawn again: a context goes through the <Still> of ListOrFound.jsx, which says that typing doesn't wait for the list. With 204 cards the
  // first letters take 280 to 510 ms, with 13 about 130. Let `choose` and `link` read `choice` and `where` from a ref, and give the cards
  // a context that stays the same while one types (words, features, subject's name and link); `bar`, `setBar` and the counts in another.
  const context = useMemo(() => ({ words, features: words.features, subject, wide, bar, setBar }), [words, subject, wide, bar]);

  const way = (key, options, now) => {
    const all = Object.values(options).reduce((a, b) => a + b, 0);
    return {
      key,
      name: words.subjects[key],
      value: now,
      options: [
        { value: null, label: words.subjects.any, count: all },
        ...Object.entries(options).map(([value, count]) => ({ value, label: words.subjects[value], lang: value === 'hi' ? 'hi' : undefined, count })),
      ],
      said: now ? words.sentence[now] : null,
    };
  };
  const isAll = !chosen && !among && !saved;
  // The talk that was left part way, while nothing is chosen
  const left = words.features.resume && !narrowed && kept.at[kept.last] ? talks?.find(({ id }) => id === kept.last) : null;
  const { hi = 0, en = 0 } = counts.languages;
  const ways = [words.features.lang && way('language', { hi, en }, language), words.features.length && way('length', counts.lengths, length)].filter(Boolean);
  const standing = first.map((key) => subject(key)).filter(({ key }) => built.counts.tags[key] || built.counts.topics[key]);
  const offered = first.map((key) => subject(key)).filter(({ count }) => count);
  // What a search stays in, told: "Anger, English, Under 10"
  const told = [
    ...(saved ? [words.subjects.saved] : []),
    ...(chosen ? [chosen] : (among ?? [])).map((key) => names[key]),
    ...ways.filter(({ value }) => value).map(({ value, options }) => options.find((option) => option.value === value).label),
  ];
  const type = (q) => (q || Find.keepsList || fromBar || window.matchMedia(NAV_COMPACT).matches ? setTyped({ q }) : close());
  // Opened as a step, it closes as Back would. Where the list stood there all the while and the reader has
  // moved on through it, they stay where they are
  const close = () => {
    const { searching, begun = window.scrollY } = window.history.state ?? {};
    if ((Find.keepsList || fromBar) && !q?.trim() && Math.abs(window.scrollY - begun) > 2) {
      setTyped(null);
      write(addressOf({ ...choice, q: null }, base, window.location.search), false, { topic, searching: false, fromBar: false });
    } else if (searching) window.history.back();
    else choose({ q: null });
  };

  return {
    context,
    head: {
      words,
      subject: chosen ? { ...subject(chosen), isTag: Boolean(tag) } : null,
      everything: { name: words.subjects.everything, change: { topic: null, tag: null }, count: everything, on: isAll, link: link({ topic: null, tag: null }, isAll) },
      saved: words.features.save && (kept.saved.length || saved) ? { name: words.subjects.saved, count: kept.saved.length, on: saved, link: link({ saved: true }, saved) } : null,
      among,
      topics: topics
        .filter((t) => counts.topics[t.key])
        .map((t) => ({ ...subject(t.key), open: t.key === topic, tags: t.tags.filter((key) => counts.tags[key]).map((key) => subject(key, t.key)) })),
      // With the topics and tags that have no talk just now, so nothing moves as the others are counted
      index: topics
        .filter((t) => built.counts.topics[t.key])
        .map((t) => ({ ...subject(t.key), open: t.key === topic, tags: t.tags.filter((key) => built.counts.tags[key]).map((key) => subject(key, t.key)) })),
      first: offered,
      standing,
      ways,
      choose,
      count: total,
      goOn: left && { talk: left, ...placeIn(kept, left) },
      search: {
        q,
        fromBar,
        wake: () => {
          importFound().catch(() => {});
          ['/talks/subjects.json', '/talks/texts.json'].forEach((address) => fetched(address).catch(() => {}));
        },
        // What useFound is given of the page, for a search that shows an answer of its own
        scope: { talks, topics, chosen: within, narrowed: told.length > 0, inFilms: words.features.said },
        // atTop: also where the list stays, the page goes to its top;  fromBar: nothing changes, whatever the head,
        // until there is an answer (ListOrFound)
        open: ({ fromBar = false, atTop = !Find.keepsList && !fromBar } = {}) => {
          const stays = (Find.keepsList || fromBar) && { more, newer, rested, begun: atTop ? 0 : Math.round(window.scrollY) };
          // For the way back, as for a time (`begin`)
          if (atTop || fromBar) keepPlace(fromBar);
          write(addressOf({ ...choice, q: '' }, base, window.location.search), true, { topic, searching: true, ...(fromBar && { fromBar }), ...stays });
          if (atTop) window.scrollTo({ top: 0, behavior: 'instant' });
        },
        type,
        close,
      },
    },
    found: q === null ? null : {
      q,
      talks,
      chosen: within,
      within: told.join(', ') || null,
      topics,
      first: offered,
      kind: place,
      choose,
      type,
      everywhere: () => choose({ ...NOTHING, q, place }),
    },
    list: {
      // Which list it is: another view is another list, more of the same is not
      view: viewOf(choice),
      // Nobody has asked for the talks it was built with, and the others haven't come
      isAwaited: !talks && viewOf(choice) !== viewOf({ ...NOTHING, ...subjectOf(topics, builtOn) }),
      asked,
      talks: listed.map((talk) => texts.get(talk.id) ?? talk),
      all: on ?? listed,
      total,
      narrowed,
      step,
      // More were asked for than are here: they are still being fetched
      isComing: listed.length < part.end - part.first,
      clear: () => choose({ topic: null, tag: null, language: null, length: null }),
      first: part.first,
      // It stands large where nothing is chosen, at the head of the whole list
      lead: !narrowed && !part.first,
      waiting: Boolean(from && !talks),
      showMore: part.end < total ? (by = step, restedAt) => write(where, false, { more: more + by, ...(restedAt && { rested: [...rested, restedAt] }) }) : null,
      rested,
      showNewer: part.first ? () => write(where, false, { newer: newer + step }) : null,
      times: times.length > 1 ? times : [],
      began: at > 0 ? { at: at - part.first, time: from } : null,
      begin,
      addressAt: (time) => addressOf({ ...choice, from: time }, base, where.split('?')[1]),
    },
  };
}
