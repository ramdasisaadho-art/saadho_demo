import { useLayoutEffect, useState } from 'react';
import { useUnfolds } from './useUnfolds.js';

/**
 * What is seen of the five places' topics (PlaceTopics), and how it unfolds (useUnfolds). Where there is little room a
 * topic shows its subjects only when it is pressed, one at a time; what is chosen stands in its open one.
 * whole:  a ref to what they stand in;  places: [{ name, topics }] (inPlaces.js, `byPlace`)
 * open:   the name of the one that is unfolded, or null;  follows: a ref to what stands under them, outside of `whole`
 * Returns topicsOf(place): what PlaceTopics is given for it, or null while there is nothing of it to be seen
 */
export function useOpenPlace(whole, { places, open, follows }) {
  const steps = useSaysOne(whole, '[data-unfolds]', '--steps');
  const [now, setNow] = useState({ place: open, topic: chosenIn(places, open) });
  // The one before is there until it has gone by light
  const [was, setWas] = useState(null);
  if (open !== now.place) {
    setWas(now);
    setNow({ place: open, topic: chosenIn(places, open) });
  }
  useUnfolds(whole, { follows, told: `${now.place} ${now.topic}` });
  return ({ name, topics }) => {
    const one = [now, was].find((one) => one?.place === name);
    if (!one) return null;
    return {
      name,
      topics,
      steps,
      isAway: one !== now,
      shown: one.topic,
      press: (key) => setNow({ place: name, topic: key === one.topic ? null : key }),
    };
  };
}

/** The topic of a place that what is chosen stands in. */
export const chosenIn = (places, name) => places.find((place) => place.name === name)?.topics.find(({ on, tags }) => on || tags.some((tag) => tag.on))?.key ?? null;

/** Whether there is so little room that a topic is one more step: the CSS says 1 for the property `name` of the first `which` in `whole`. */
export function useSaysOne(whole, which, name) {
  const [is, set] = useState(false);
  useLayoutEffect(() => {
    const room = whole.current.querySelector(which);
    const ask = () => set(getComputedStyle(room).getPropertyValue(name).trim() === '1');
    ask();
    // It changes how high they are, so not while that is being seen
    let frame = 0;
    const seen = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(ask);
    });
    seen.observe(whole.current);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
    };
  }, [whole, which, name]);
  return is;
}
