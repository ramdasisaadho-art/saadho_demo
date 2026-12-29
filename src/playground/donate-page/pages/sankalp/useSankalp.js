import { useLayoutEffect, useState } from 'react';
import { useGift } from '../../given/useGift.js';

/**
 * useGift, and what a page with one sentence needs besides. The sentence begins with the first slide's gift.
 *   isOwn          someone has chosen here by hand (a tab, a cause, an amount): the page's general buttons then give that
 *   isMoved        Monthly was pressed with a cause that is given once only, so the sentence went on to the general one: a line says so
 *   amountOn(monthly)   the amount that would count there, or null: the two tabs have amounts of their own
 *   change…        the same as useGift's, by hand
 */
export function useSankalp({ words, giving }) {
  const gift = useGift(giving);
  const [isOwn, setOwn] = useState(false);
  const [isMoved, setMoved] = useState(false);
  const [first] = words.hero.slides;

  const start = (to) => {
    setMoved(false);
    gift.start(to);
  };
  // Before the first paint. (On a built page the first slide's gift would be the giving's `fallback`)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => start(first.buttons[0].gift), [first.key]);

  return {
    ...gift,
    isOwn: isOwn || gift.amount !== null,
    isMoved,
    start,
    amountOn: (monthly) => (gift.own !== '' || giving.amounts[monthly ? 'monthly' : 'once'].includes(gift.picked) ? gift.amount : null),
    changeTab: (tab) => {
      setOwn(true);
      setMoved(tab === 'monthly' && !gift.summary.cause.monthly);
      gift.setTab(tab);
    },
    changeCause: (key) => {
      setOwn(true);
      setMoved(false);
      gift.setCause(key);
    },
    again: () => {
      setOwn(false);
      gift.again();
    },
  };
}
