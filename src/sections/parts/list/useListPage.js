import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { NAV_COMPACT, ONE_COLUMN } from '#lib/breakpoints.js';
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

/** What draws what is found, fetched as the search is first touched. */
export const importFound = () => import('./found/Found.jsx');

/** What a list is chosen by, as one word. */
const viewOf = ({ topic, tag, among, saved, language, length }) => JSON.stringify([tag ?? topic, among, saved, language, length]);

/** A page that keeps nothing for the reader, and whose items are whole from the first. */
const NONE = [];
const WHOLE = new Map();
const areWhole = () => WHOLE;

/**
 * What is chosen on a list's page and what follows from it. The choice is the address (address.js),
 * so a link shows it and Back undoes it. The page is built with its first items (`built`); once all of them (`items`)
 * are there, everything is worked out here. What the page hands it: ListPage.jsx.
 *
 * Find:  the head's design, which may say that it has a place among the talks (keepsCell), and that the
 *        list has the page's whole width (wide), or stays while nothing is typed (keepsList)
 * Tags:  the head's ways to subjects, which may say that the head stays as it is with one chosen (stays)
 * Cards: the list's design, which may say how many are enough at a time (phoneStep), that it needs the
 *        texts (needsTexts), and that the first stands as the others do (allAlike)
 * More:  the design of the way through it, which may say that it goes to a time (more/README.md)
 * Bar:   what stays at hand, which may say that the years open from it (Bar.opensYears)
 * Returns { head, list, found, context }: what the head is given (find/README.md), what the list is,
 * what the search is given (found/Found.jsx; null while nothing is searched for), and
 * what their pieces share (ListContext).
 */
export function useListPage({
  base, title, subject: builtOn, topics, tags, first, words, features, built, items, picture, look, Still, hrefOf, stillOf, loadSource,
  step: usual = 12, short = 24, saved: keeps = NONE, last = null, useTexts = areWhole,
}, { Find, Tags, Cards, More, Bar }) {
  const { where, choice, setTyped, more, newer, rested, fromBar } = useStep({ base, topics, builtOn });
  useReturn();
  const names = useMemo(() => Object.fromEntries([...topics, ...tags].map(({ key, name }) => [key, name])), [topics, tags]);

  const { topic, tag, among, language, length, q, place } = choice;
  const saved = features.save && choice.saved;
  const only = useMemo(() => (saved ? new Set(keeps) : undefined), [saved, keeps]);
  const chosen = tag ?? topic;
  const within = useMemo(() => ({ topic, tag, among, only, language, length }), [topic, tag, among, only, language, length]);
  const counts = useMemo(() => (items ? countChoices(items, topics, tags, within) : built.counts), [items, topics, tags, within, built]);
  const on = useMemo(() => items?.filter((item) => passes(item, within)), [items, within]);
  const everything = useMemo(() => (items ? items.filter((item) => passes(item, { language, length })).length : built.all), [items, language, length, built]);

  const narrowed = Boolean(chosen || among || saved || language || length);
  const oneColumn = useMediaQuery(ONE_COLUMN);
  const step = (oneColumn && Cards.phoneStep) || usual;
  const jumps = More.jumps || Bar.opensYears;
  const from = jumps ? choice.from : null;
  const at = on ? startAt(on, from) : 0;
  const total = on ? on.length : built.total;
  // One more where the first takes a whole row, one fewer where the head has a place in it, so the rows
  // are whole
  const compact = useMediaQuery(NAV_COMPACT);
  // On a phone they stand in one column, and there are as many as it asks for
  const large = !(oneColumn && Cards.phoneStep) && !Cards.allAlike;
  const part = partOf(total, { at, step, lead: large ? 1 : Find.keepsCell && !compact ? -1 : 0, newer, older: more });
  const listed = (on ?? built.items).slice(part.first, part.end);
  // Nobody has asked for another list than the page was built with
  const isBuilts = viewOf(choice) === viewOf({ ...NOTHING, ...subjectOf(topics, builtOn) });
  const times = useMemo(() => {
    if (!jumps || total <= short) return NONE;
    if (on) return timesOf(on);
    return isBuilts && !from ? built.times : [];
  }, [jumps, total, short, on, isBuilts, from, built]);
  const texts = useTexts(built, Cards.needsTexts && listed);
  // The large card is the first thing seen: another list waits for the words it tells, so they don't come after it
  const leadLacks = Boolean(Cards.needsTexts && !part.first && listed.length && !texts.has(listed[0].id));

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
  /** More of this list. While another is on its way this one still stands there (useListTurn): it adds nothing then, for the address is the other's. */
  const grow = (state) => latest.current.choice === choice && write(where, false, state);
  // Every card has it: it changes only when something in it does, never with a letter
  const context = useMemo(() => ({ words, features, subject, wide, bar, setBar, picture, look, Still, hrefOf, stillOf }), [words, features, subject, wide, bar, picture, look, Still, hrefOf, stillOf]);

  const isAll = !chosen && !among && !saved;
  const ways = waysOf({ words, features, counts, language, length });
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
      saved: features.save && (keeps.length || saved) ? { name: words.subjects.saved, count: keeps.length, on: saved, link: link({ saved: true }, saved) } : null,
      among,
      ...by,
      ways,
      choose,
      count: total,
      // What was left part way, while nothing is chosen
      goOn: features.resume && !narrowed ? last : null,
      search: {
        q,
        fromBar,
        wake: () => {
          importFound().catch(() => {});
          loadSource().then(({ makeReady }) => makeReady?.({ items, topics, tags, inFilms: features.said })).catch(() => {});
        },
        // What useFound is given of the page, for a search that shows an answer of its own
        scope: { items, topics, tags, chosen: within, narrowed: Boolean(told), inFilms: features.said, loadSource },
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
      items,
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
      // Others were asked for, and they haven't come; or the words of the one that stands first
      isAwaited: (!items && !isBuilts) || leadLacks,
      asked,
      items: listed.map((item) => texts.get(item.id) ?? item),
      all: on ?? listed,
      total,
      narrowed,
      step,
      // More were asked for than are here: they are still being fetched
      isComing: listed.length < part.end - part.first,
      clear: () => choose({ topic: null, tag: null, language: null, length: null }),
      first: part.first,
      // The first stands large, whatever is chosen, at the head of the list
      lead: !part.first,
      waiting: Boolean(from && !items),
      showMore: part.end < total ? (by = step, restedAt) => grow({ more: more + by, ...(restedAt && { rested: [...rested, restedAt] }) }) : null,
      rested,
      showNewer: part.first ? () => grow({ newer: newer + step }) : null,
      times: times.length > 1 ? times : [],
      began: at > 0 ? { at: at - part.first, time: from } : null,
      begin,
      addressAt: (time) => addressOf({ ...choice, from: time }, base, where.split('?')[1]),
    },
  };
}
