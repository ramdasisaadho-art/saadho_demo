import { useLayoutEffect } from 'react';
import { takeLetter, useTaken } from './opening.js';

/** The large first letter the page is built with (components/articles/look/StartLetter.astro), put back where it was. isFolio: the one of two lines */
export function StartLetter({ paragraph, built, isFolio = false }) {
  useTaken(paragraph, 'start-built', takeLetter);
  useLayoutEffect(() => {
    if (built) {
      built.classList.toggle('start-letter--folio', isFolio);
      paragraph.prepend(built);
    }
    return () => built?.remove();
  }, [paragraph, built, isFolio]);
  return null;
}

export const StartFolio = (props) => <StartLetter {...props} isFolio />;
