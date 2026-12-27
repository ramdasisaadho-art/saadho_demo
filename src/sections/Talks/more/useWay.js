import { useRef } from 'react';
import { isPlainClick } from '#lib/links.js';
import { useLeap } from './useLeap.js';
import { useListGrown } from './useListGrown.js';

/**
 * What a design of the way through the list is given (README.md), from the page's list (useTalksPage)
 * and where it stands: `within`, a ref.
 */
export function useWay({ view, talks, total, first, times, began, step, isComing, rested, narrowed, all, showMore, showNewer, begin, addressAt }, within) {
  const moves = useRef(null);
  const grown = useListGrown(within, talks.length, moves);
  const end = first + talks.length;
  // The first of the years is where the list begins of itself
  const timeOf = (time) => (time === times[0]?.key || time === times[0]?.months[0].key ? null : time);
  const { isAway, leap } = useLeap({
    view,
    moves,
    begin: (time) => {
      grown.begin();
      begin(timeOf(time));
    },
  });
  return {
    talks,
    all,
    first,
    end,
    total,
    times,
    began,
    step,
    isComing,
    rested,
    narrowed,
    isAway,
    moves,
    older: showMore && (({ to = end + step, bySelf = false, inSight = !bySelf } = {}) => {
      if (inSight) {
        moves.current?.leaves('older');
        if (bySelf) grown.olderBySelf();
        else grown.older();
      }
      showMore(to - end, inSight ? end : undefined);
    }),
    newer: showNewer && (() => {
      grown.newer();
      showNewer();
    }),
    link: (time) => ({
      href: addressAt(timeOf(time)),
      onClick: (e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        leap(time);
      },
    }),
    goTo: leap,
    // Another choice made from the bar that stays: its list begins under the header, and the keyboard stays in the bar
    again: grown.again,
  };
}
