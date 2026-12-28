import { useLayoutEffect } from 'react';
import { takeLetter, useTaken } from './opening.js';

/** The large first letter the page is built with (components/articles/look/StartLetter.astro), put back where it was. */
export function StartLetter({ paragraph, built }) {
  useTaken(paragraph, 'start-built', takeLetter);
  useLayoutEffect(() => {
    if (built) paragraph.prepend(built);
    return () => built?.remove();
  }, [paragraph, built]);
  return null;
}
