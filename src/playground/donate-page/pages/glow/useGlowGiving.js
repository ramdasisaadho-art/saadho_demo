import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

/** Which of the tab's amounts stands there until one chooses */
const FIRST = 1;

/**
 * How one gives by one amount and its bead, without its look: what the dark page (GlowGive) and the light one (../bright/BrightGive) both do.
 *
 *   field, choosers      refs: the amount's field; the underlined words of GlowFor, { cause, duration }
 *   open, setOpen        which of these two is being chosen, or null;  choices: what GlowChoice needs for it;  shut(which, change): chosen, or left
 *   wasOnce              one turned to the monthly tab with a cause that is given once only: to be said
 *   isAbout              the second step: who gives
 *   amount, amounts, onAmount(n), onTab(tab), onSubmit(e)
 *   keepAmount()         an empty amount isn't left behind
 */
export function useGlowGiving({ words, giving, gift, placeRef }) {
  const { form } = words;
  const field = useRef(null);
  const choosers = useRef({});
  const [open, setOpen] = useState(null);
  // Winter Seva is given once: said, where one turned to the monthly tab with it
  const [wasOnce, setWasOnce] = useState(false);
  const isAbout = gift.step === 'details';
  const { amounts, amount } = gift;

  // An amount is always there: at first, and in a tab that hasn't the one chosen in the other
  useEffect(() => {
    if (amount === null && document.activeElement !== field.current) gift.pick(amounts[FIRST]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amount, gift.tab]);
  // A button of the page may have brought another tab, or cause
  useEffect(() => setOpen(null), [gift.tab, gift.step]);

  const keepAmount = () => amount === null && gift.pick(amounts[FIRST]);

  function onTab(tab) {
    setWasOnce(tab === 'monthly' && !giving.causes.find(({ key }) => key === gift.cause).monthly);
    const at = amounts.indexOf(gift.picked);
    gift.setTab(tab);
    if (at >= 0) gift.pick(giving.amounts[tab][at]);
  }

  const onAmount = (n) => (amounts.includes(n) ? gift.pick(n) : gift.onOwn(String(n)));

  function shut(which, change) {
    flushSync(() => {
      change?.();
      setOpen(null);
    });
    choosers.current[which]?.focus({ preventScroll: true });
  }

  function onSubmit(e) {
    e.preventDefault();
    if (isAbout) return void gift.submit();
    field.current.blur();
    if (gift.next()) requestAnimationFrame(() => placeRef.current?.scrollIntoView({ block: 'start' }));
    return undefined;
  }

  const choices = {
    cause: { label: form.cause.label, options: gift.causes.map(({ key, name }) => ({ key, text: name })), chosen: gift.cause, choose: gift.setCause },
    duration: {
      label: form.duration.label,
      options: giving.durations.map((months) => ({ key: months, text: form.duration.options[months] })),
      chosen: gift.months,
      choose: gift.setMonths,
    },
  }[open];

  return { field, choosers, open, setOpen, wasOnce, isAbout, amount, amounts, keepAmount, onTab, onAmount, shut, onSubmit, choices };
}
