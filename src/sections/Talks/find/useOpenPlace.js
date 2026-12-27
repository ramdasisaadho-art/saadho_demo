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
  const steps = useSteps(whole);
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
const chosenIn = (places, name) => places.find((place) => place.name === name)?.topics.find(({ on, tags }) => on || tags.some((tag) => tag.on))?.key ?? null;

/* TODO(code, low): useOneByOne of playground/subject-menu/SubjectMenu.jsx is this hook with another property, and `chosenIn` above is there too, word for word.
   Give this the element and the name of the property, export both, and take them from here. */
/** Whether there is so little room that a topic is one more step: the CSS says so of the room they unfold in (--steps). */
function useSteps(whole) {
  const [is, set] = useState(false);
  useLayoutEffect(() => {
    const room = whole.current.querySelector('[data-unfolds]');
    const ask = () => set(getComputedStyle(room).getPropertyValue('--steps').trim() === '1');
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
  }, [whole]);
  return is;
}
