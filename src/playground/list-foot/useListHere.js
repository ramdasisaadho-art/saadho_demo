import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useMediaQuery } from '#lib/hooks.js';
import { isPlainClick } from '#lib/links.js';
import { afterTransitions } from '#lib/motion.js';
import { startAt, timesOf } from '#lib/talks/times.js';
import { useListGrown } from '#sections/Talks/more/useListGrown.js';
import { useAllTalks, useTexts } from '#sections/Talks/useTalksData.js';
import { leaves } from './leaves.js';
import { stepTo } from './steps.js';

const NOT_BUILT = { talks: [], newest: null };
/** A list as long as this is gone through by hand (useTalksPage.js). */
const SHORT_LIST = 24;

/** The lists there are to stand under. No subject has 44 talks in three years today: these are as many real ones. */
const LISTS = {
  all: (talks) => talks,
  subject: (talks) => talks.filter(({ topics, published }) => published >= '2024' && topics.includes('self-identity')),
  short: (talks) => talks.filter(({ tags }) => tags.includes('mantra')),
};

/**
 * The page's list, in small: what a foot is given (src/sections/Talks/more/README.md), and the way it goes on.
 * now: the piece's state, { of, from, shown }: which list, the time it was begun at, and how many talks of the list stand
 *      before its foot. Gone to by a way, it goes on or leaps there as by a press
 * within: a ref to what holds the talks;  foot: a ref to what holds the foot
 * Beyond the page's own it is given, which the page would have to learn:
 *   older({ to, bySelf })  to: how many are to stand before the foot then (stepTo's without);  bySelf: nobody pressed,
 *                          so the keyboard stays where it is
 *   all                    every talk of the list, for a glimpse of those that come
 *   end                    how many stand before the foot, counted from the newest
 * Returns { way, stands: how many of the list stand before the first that is drawn;  isAway: the films go, for others to come;  came: { had }, how many stood there before the last came }
 */
export function useListHere({ of = 'all', from = null, shown }, { within, foot }) {
  const talks = useAllTalks();
  const all = useMemo(() => (talks ? LISTS[of](talks) : []), [talks, of]);
  const total = all.length;
  const times = useMemo(() => {
    const years = total > SHORT_LIST ? timesOf(all) : [];
    return years.length > 1 ? years : [];
  }, [all, total]);
  const isNarrow = useMediaQuery('(max-width: 699px)');

  const asked = [of, from, shown].join();
  const [at, setAt] = useState({ asked, from, end: shown, cut: null, came: null });
  // The time that is gone to, while the films that stood here go
  const [leapt, leap] = useState(null);
  const list = useMemo(() => ({ times, total }), [times, total]);
  const begins = startAt(all, at.from);
  // A state is looked at with the last two rows over its foot; what has come since stands there whole
  const first = Math.max(begins, at.cut ?? at.end - (isNarrow ? 2 : 4));
  const end = Math.min(at.end, total || at.end);
  const texts = useTexts(NOT_BUILT, total > 0 && all.slice(first, end));
  const onShow = all.slice(first, end).map((talk) => texts.get(talk.id) ?? talk);
  const grown = useListGrown(within, onShow.length);

  const older = (to, bySelf) => {
    if (!bySelf) {
      leaves(foot.current);
      grown.older();
    }
    setAt((was) => ({ ...was, end: to, cut: first, came: { had: end - first, bySelf } }));
  };
  const land = useRef(null);
  useLayoutEffect(() => {
    land.current = (time) => {
      leaves(foot.current);
      grown.begin();
      const start = startAt(all, time);
      leap(null);
      setAt((was) => ({ ...was, from: time, end: stepTo(list, start), cut: start, came: { had: 0 } }));
    };
  });
  useEffect(() => {
    if (!leapt) return undefined;
    let isHere = true;
    afterTransitions(within.current, (t) => t.effect.target === within.current).then(() => isHere && land.current(leapt.time));
    return () => {
      isHere = false;
    };
  }, [leapt, within]);

  // Another state of the piece
  const go = useRef(null);
  useLayoutEffect(() => {
    go.current = () => {
      if (at.asked === asked || !total) return;
      setAt((was) => ({ ...was, asked }));
      const isSame = of === at.asked.split(',')[0];
      if (isSame && from !== at.from) leap({ time: from });
      else if (isSame && shown === stepTo(list, end)) older(shown);
      else setAt({ asked, from, end: shown, cut: null, came: null });
    };
  });
  useLayoutEffect(() => go.current(), [asked, total]);

  const timeOf = (time) => (time === times[0]?.key ? null : time);
  const way = {
    talks: onShow,
    first: begins,
    end,
    total,
    times,
    all,
    began: at.from ? { at: 0, time: at.from } : null,
    older: end < total ? ({ to = stepTo(list, end), bySelf = false } = {}) => older(to, bySelf) : null,
    newer: begins > 0 && first === begins ? () => setAt((was) => ({ ...was, from: null, cut: Math.max(0, begins - 12) })) : null,
    link: (time) => ({
      href: timeOf(time) ? `/talks?from=${time}` : '/talks',
      onClick: (e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        leap({ time: timeOf(time) });
      },
    }),
    goTo: (time) => leap({ time: timeOf(time) }),
  };
  return { way, stands: first, isAway: Boolean(leapt), came: at.came, isHere: total > 0 };
}
