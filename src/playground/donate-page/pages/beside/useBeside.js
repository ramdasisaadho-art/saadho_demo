import { useEffect, useState } from 'react';
import { useGift } from '../../given/useGift.js';

// The amount that is chosen as one comes, by tab
const BEGINS = { once: 2500, monthly: 2100 };
const FREE = { cause: false, tab: false };

/**
 * The giving (useGift) that goes along with what one looks at.
 *
 *   follow(scene.gift)   one is looking at a photograph now: the offering turns to what it shows. Whatever someone has pressed stays as it is
 *   setCause, setTab, pick, start, setMonths   a press: from then on that is theirs, and following leaves it alone
 *   fixed                whether what for was chosen by a press
 *   isOwn, writeOwn(on)  whether an amount of one's own is being written, in place of the amounts
 *   offer()              on to the person's details; false while there is no amount. Until one is back it goes along with nothing
 *   again()              after the thanks: nothing is chosen, and it goes along again
 * All else is useGift's.
 */
export function useBeside(giving) {
  const gift = useGift(giving);
  const [pressed, setPressed] = useState(FREE);
  const [isOwn, setOwn] = useState(false);
  const { tab, picked } = gift;
  const holds = (what) => setPressed((now) => ({ ...now, ...what }));

  // There is always an amount, but while one writes one's own
  useEffect(() => {
    if (!isOwn && picked === null) gift.pick(BEGINS[tab]);
  }, [isOwn, picked, tab]);

  function follow({ cause, monthly }) {
    if (pressed.cause || gift.step !== 'gift') return;
    const to = monthly ? 'monthly' : 'once';
    if (!pressed.tab) gift.setTab(to);
    // (a season's campaign isn't given every month: there it stays with what it has)
    const goesMonthly = giving.causes.find(({ key }) => key === cause)?.monthly;
    if (goesMonthly || (pressed.tab ? tab : to) === 'once') gift.setCause(cause);
  }

  return {
    ...gift,
    follow,
    fixed: pressed.cause,
    setCause: (key) => {
      if (!giving.causes.find((cause) => cause.key === key).monthly) gift.setTab('once');
      gift.setCause(key);
      holds({ cause: true });
    },
    setTab: (to) => {
      gift.setTab(to);
      holds({ tab: true });
    },
    // An amount belongs to its tab
    pick: (n) => {
      gift.pick(n);
      holds({ tab: true });
    },
    onOwn: (text) => {
      gift.onOwn(text);
      holds({ tab: true });
    },
    start: (wanted) => {
      gift.start(wanted);
      holds({ cause: true, tab: true });
    },
    isOwn,
    writeOwn: (on) => {
      setOwn(on);
      if (on) holds({ tab: true });
      else gift.onOwn('');
    },
    offer: gift.next,
    again: () => {
      gift.again();
      setOwn(false);
      setPressed(FREE);
    },
  };
}
