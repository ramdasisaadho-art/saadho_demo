import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { placeIn, useKept } from '#components/talks/kept.js';
import { NAV_COMPACT, ONE_COLUMN } from '#lib/breakpoints.js';
import { fetched } from '#lib/fetched.js';
import { useMediaQuery } from '#lib/hooks.js';
import { keepPlace } from '#lib/keptPlace.js';
import { isPlainClick } from '#lib/links.js';
import { NOTHING, addressOf, subjectOf } from '#lib/talks/address.js';
import { countChoices, passes } from '#lib/talks/filters.js';
import { say } from '#lib/talks/tell.js';
import { partOf, startAt, timesOf } from '#lib/talks/times.js';
import { toldOf, topicsBy, waysOf } from './choicesOf.js';
import { useReturn } from './useReturn.js';
import { useStep, write } from './useStep.js';
import { useAllTalks, useTexts } from '#sections/Talks/useTalksData.js';

/** What draws what is found, fetched as the search is first touched. */
export const importFound = () => import('./found/Found.jsx');

/** What a list is chosen by, as one word. */
const viewOf = ({ topic, tag, among, saved, language, length }) => JSON.stringify([tag ?? topic, among, saved, language, length]);

/** How many talks are shown at first, and how many "Show more talks" adds. */
const STEP = 12;

/** A list as long as this is gone through by hand: longer ones offer their years to go to. */
const SHORT_LIST = 24;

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
 * what their pieces share (ListContext).
 */
export function useListPage({ base, title, subject: builtOn, topics, tags, first, words, built }, { Find, Tags, Cards, More, Bar }) {
  const { where, choice, setTyped, more, newer, rested, fromBar } = useStep({ base, topics, builtOn });
  useReturn();
  const talks = useAllTalks();
  const names = useMemo(() => Object.fromEntries([...topics, ...tags].map(({ key, name }) => [key, name])), [topics, tags]);

  const keeps = useKept((kept) => kept.saved);
  const { topic, tag, among, language, length, q, place } = choice;
  const saved = words.features.save && choice.saved;
  const only = useMemo(() => (saved ? new Set(keeps) : undefined), [saved, keeps]);
  const chosen = tag ?? topic;
  const within = useMemo(() => ({ topic, tag, among, only, language, length }), [topic, tag, among, only, language, length]);
  const counts = useMemo(() => (talks ? countChoices(talks, topics, tags, within) : built.counts), [talks, topics, tags, within, built]);
  const on = useMemo(() => talks?.filter((talk) => passes(talk, within)), [talks, within]);
  const everything = useMemo(() => (talks ? talks.filter((talk) => passes(talk, { language, length })).length : built.all), [talks, language, length, built]);

  const narrowed = Boolean(chosen || among || saved || language || length);
  const oneColumn = useMediaQuery(ONE_COLUMN);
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
  // Nobody has asked for another list than the page was built with
  const isBuilts = viewOf(choice) === viewOf({ ...NOTHING, ...subjectOf(topics, builtOn) });
  const times = useMemo(() => {
    if (!jumps || total <= SHORT_LIST) return [];
    if (on) return timesOf(on);
    return isBuilts && !from ? built.times : [];
  }, [jumps, total, on, isBuilts, from, built]);
  const texts = useTexts(built, Cards.needsTexts && listed);

  useEffect(() => {
    const now = chosen ? say(words.titleOn, { subject: names[chosen] }) : title;
    const [, study = '', site = ''] = document.title.match(/^(Study: )?.*?( · [^·]*)$/) ?? [];
    document.title = `${study}${now}${site}`;
  }, [chosen, names, words, title]);

  // That the list changes by a choice made here, and not by the browser's Back or as the page wakes (useListTurn)
  const asked = useRef(false);
  // What a press goes by is read as it comes. So `choose` and `link` stay the same while one types, and the cards, which have
  // links to subjects (`context`), aren't drawn again with each letter
  const latest = useRef(null);
  useLayoutEffect(() => {
    latest.current = { choice, fromBar };
  });
  /** Makes a choice. Another subject is a step that Back undoes, and starts at the top; where the head stays
      (Tags.stays) the page keeps its place, and the list says where it begins. */
  const choose = useCallback(
    (change) => {
      const { choice, fromBar } = latest.current;
      const { language, length } = choice;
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
    [Find, Tags, base, setTyped],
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

  // What else the address holds, which a link keeps
  const others = addressOf(NOTHING, '', where.split('?')[1]).slice(1);
  /** A choice as a true link: it opens in a new tab too, and works before the script does. */
  const link = useCallback(
    (change, isOn) => ({
      href: addressOf({ ...NOTHING, language, length, ...change }, base, others),
      'aria-current': isOn ? 'true' : undefined,
      onClick: (e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        choose(change);
      },
    }),
    [choose, base, others, language, length],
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
  // Every card has it: it changes only when something in it does, never with a letter
  const context = useMemo(() => ({ words, features: words.features, subject, wide, bar, setBar }), [words, subject, wide, bar]);

  const isAll = !chosen && !among && !saved;
  // The talk that was left part way, while nothing is chosen
  const last = useKept((kept) => kept.last);
  const second = useKept((kept) => kept.at[kept.last]);
  const goOn = useMemo(() => {
    const left = words.features.resume && !narrowed && second && talks?.find(({ id }) => id === last);
    return left ? { talk: left, ...placeIn({ at: { [last]: second } }, left) } : null;
  }, [words, narrowed, talks, last, second]);
  const ways = waysOf({ words, counts, language, length });
  const told = toldOf({ words, names, ways, saved, chosen, among });
  const by = useMemo(() => {
    const all = first.map((key) => subject(key));
    return {
      topics: topicsBy(counts, { topics, subject, open: topic }),
      // With the topics and tags that have no talk just now, so nothing moves as the others are counted
      index: topicsBy(built.counts, { topics, subject, open: topic }),
      first: all.filter(({ count }) => count),
      standing: all.filter(({ key }) => built.counts.tags[key] || built.counts.topics[key]),
    };
  }, [first, counts, built, topics, subject, topic]);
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
      saved: words.features.save && (keeps.length || saved) ? { name: words.subjects.saved, count: keeps.length, on: saved, link: link({ saved: true }, saved) } : null,
      among,
      ...by,
      ways,
      choose,
      count: total,
      goOn,
      search: {
        q,
        fromBar,
        wake: () => {
          importFound().then(({ makeReady }) => makeReady(topics, words.features.said)).catch(() => {});
          ['/talks/subjects.json', '/talks/texts.json'].forEach((address) => fetched(address).catch(() => {}));
        },
        // What useFound is given of the page, for a search that shows an answer of its own
        scope: { talks, topics, chosen: within, narrowed: Boolean(told), inFilms: words.features.said },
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
      within: told,
      topics,
      first: by.first,
      kind: place,
      choose,
      type,
      everywhere: () => choose({ ...NOTHING, q, place }),
    },
    list: {
      // Which list it is: another view is another list, more of the same is not
      view: viewOf(choice),
      // Other talks were asked for, and they haven't come
      isAwaited: !talks && !isBuilts,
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
