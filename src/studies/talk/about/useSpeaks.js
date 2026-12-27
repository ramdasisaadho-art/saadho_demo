import { useEffect, useState } from 'react';

/**
 * Whether it is his words that stand under the film just now, and not what the talk is about: from when it first plays until
 * it is over. A moment without a voice, as the film is moved or waited for, changes nothing.
 * film:  as a design of `about` is given it (components/talks/about/README.md)
 * comesBack: ms; what the talk is about comes back once the film has been paused for so long. Left out: only at its end
 */
export function useSpeaks({ isOn, isPlaying, isWaiting }, comesBack) {
  const [speaks, set] = useState(false);
  if (speaks && !isOn) set(false);
  if (!speaks && isPlaying) set(true);
  const rests = speaks && !isPlaying && !isWaiting;
  useEffect(() => {
    if (!rests || comesBack === undefined) return undefined;
    const timer = setTimeout(set, comesBack, false);
    return () => clearTimeout(timer);
  }, [rests, comesBack]);
  return speaks;
}
