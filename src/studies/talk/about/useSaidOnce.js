import { useEffect, useState } from 'react';

/** The film may cover so much of the window over the words. */
const UNDER_FILM = '-40% 0px 0px';

/**
 * While what he says stands right under the film, YouTube's own subtitles are kept off it: the same words aren't there
 * twice. They are as their viewer has them again once these are out of sight, or the film has the whole screen.
 * words: ref to where they stand;  film: as a design is given it;  isGone: the sheet is open, and sees to it itself
 */
export function useSaidOnce(words, { isOn, subtitles }, isGone) {
  const [isSeen, setSeen] = useState(false);
  const [isWhole, setWhole] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([{ isIntersecting }]) => setSeen(isIntersecting), { rootMargin: UNDER_FILM });
    seen.observe(words.current);
    const whole = () => setWhole(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', whole);
    return () => {
      seen.disconnect();
      document.removeEventListener('fullscreenchange', whole);
    };
  }, [words]);
  const isOnce = isOn && isSeen && !isWhole && !isGone;
  useEffect(() => {
    if (!isOnce) return undefined;
    subtitles(false);
    return () => subtitles(true);
  }, [isOnce, subtitles]);
}
