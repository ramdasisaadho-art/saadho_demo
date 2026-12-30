import { useEffect, useRef, useState } from 'react';
import { afterTransitions, drawn } from '#lib/motion.js';
import { FIRST, PHOTOS } from './photos.js';

/** Once a picture is there to be shown. */
const fetched = (src) => Object.assign(new Image(), { src }).decode().catch(() => {});

/**
 * From one photograph to another, as with a lens: the one there goes out of focus, the other comes in its place while nothing is sharp, and comes into focus.
 * The words are away until it does.
 *
 *   chosen      what one can give to, or FIRST;  choose(key)
 *   photos      the photographs there are just now, one or two: [{ key, isSoft }]
 *   said        whose words are to be read, and `isAway` while they give way
 *   stage       a ref for what the photographs lie in
 *   nears(key)  one is near it: its photograph is fetched
 *
 * Whoever chooses on while it is on its way is taken to what they chose last.
 */
export function useLens() {
  const [chosen, setChosen] = useState(FIRST);
  const [photos, setPhotos] = useState([{ key: FIRST, isSoft: true }]);
  const [said, setSaid] = useState(FIRST);
  const [isAway, setAway] = useState(false);
  const stage = useRef(null);
  const wanted = useRef(FIRST);
  const isOnItsWay = useRef(false);
  const isGone = useRef(false);

  useEffect(() => {
    isGone.current = false;
    // The page opens as the lens does: into focus, once the photograph is there
    fetched(PHOTOS[FIRST].steps[0]).then(() => {
      if (isGone.current || isOnItsWay.current) return;
      setPhotos([{ key: FIRST, isSoft: false }]);
      for (const { all } of Object.values(PHOTOS)) fetched(all);
    });
    return () => void (isGone.current = true);
  }, []);

  async function goes(from) {
    isOnItsWay.current = true;
    let at = from;
    while (wanted.current !== at) {
      const old = at;
      setAway(true);
      setPhotos([{ key: old, isSoft: true }]);
      await drawn();
      await afterTransitions(stage.current);
      const next = wanted.current;
      await fetched(PHOTOS[next].all);
      if (isGone.current) return;
      at = next;
      setSaid(next);
      if (next !== old) setPhotos([{ key: old, isSoft: true }, { key: next, isSoft: true }]);
      setAway(false);
      const sharp = fetched(PHOTOS[next].steps[0]);
      await drawn();
      await afterTransitions(stage.current);
      await sharp;
      if (isGone.current) return;
      // (chosen on meanwhile: it isn't made sharp first)
      setPhotos([{ key: next, isSoft: wanted.current !== next }]);
    }
    isOnItsWay.current = false;
  }

  function choose(key) {
    wanted.current = key;
    setChosen(key);
    if (!isOnItsWay.current) goes(said);
  }

  return { chosen, choose, photos, said, isAway, stage, nears: (key) => void fetched(PHOTOS[key].steps[0]) };
}
