import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useCentre } from '#sections/Gallery/useCentre.js';

const giftOf = (slide) => slide.buttons[0].gift;

/**
 * The slides and the form always say the same: a slide that has come to rest chooses its gift, and a gift chosen in the form brings its slide (the
 * one with just that gift, else the one with the same cause; for a gift that has none the photograph stays). Only one of the two leads at a time.
 *
 * slides: hero.slides;  gift: useGift's
 * Gives what the row needs (rowRef, itemsRef, gallery: useCentre's), next() for "Swipe →", and for whatever changes the gift:
 *   chooseTab(tab), chooseCause(key)
 *   start(gift)      a button of the page was pressed
 *   isOnce           a cause that is given once only was just turned away from by the monthly tab
 *   offers           the slide whose gift the form holds just now, or undefined: its words stand on the letter's button
 */
export function useFoldSlides(slides, gift) {
  const rowRef = useRef(null);
  const itemsRef = useRef([]);
  const gallery = useCentre(rowRef, itemsRef, slides.length);
  const [isOnce, setIsOnce] = useState(false);
  // The slide the form has asked for, while it is on its way
  const asked = useRef(null);
  const { told, goTo } = gallery;
  const isMonthly = gift.tab === 'monthly';

  // The page begins with its first slide (the campaign may be over: then it is another)
  const first = slides[0].key;
  useLayoutEffect(() => {
    gift.start(giftOf(slides[0]));
    rowRef.current.scrollLeft = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first]);

  useEffect(() => {
    if (told === null || !slides[told]) return;
    const wasAsked = asked.current === told;
    asked.current = null;
    if (wasAsked) return;
    setIsOnce(false);
    gift.start(giftOf(slides[told]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [told]);

  function bring(cause, monthly) {
    const just = slides.findIndex((slide) => giftOf(slide).cause === cause && giftOf(slide).monthly === monthly);
    const to = just < 0 ? slides.findIndex((slide) => giftOf(slide).cause === cause && cause !== 'general') : just;
    if (to < 0 || to === gallery.at) return;
    asked.current = to;
    goTo(to);
  }

  function chooseTab(tab) {
    if (tab === gift.tab) return;
    const turnsAway = tab === 'monthly' && !gift.summary.cause.monthly;
    setIsOnce(turnsAway);
    if (turnsAway) gift.start({ cause: 'general', monthly: true });
    else gift.setTab(tab);
    bring(turnsAway ? 'general' : gift.cause, tab === 'monthly');
  }

  function chooseCause(cause) {
    setIsOnce(false);
    gift.setCause(cause);
    bring(cause, isMonthly);
  }

  function start(to) {
    setIsOnce(false);
    gift.start(to);
    bring(to.cause, to.monthly);
  }

  const byHand = (go) => () => {
    asked.current = null;
    go();
  };

  return {
    rowRef, itemsRef, gallery, isOnce, chooseTab, chooseCause, start,
    next: byHand(() => goTo((gallery.at + 1) % slides.length)),
    show: (i) => byHand(() => goTo(i))(),
    offers: slides.find((slide) => giftOf(slide).cause === gift.cause && giftOf(slide).monthly === isMonthly),
  };
}
