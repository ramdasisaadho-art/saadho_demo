import { useLayoutEffect, useRef } from 'react';
import { allThere } from '#components/arrive/arrives.js';
import { goBack, takePlace } from '#lib/keptPlace.js';
import { laidIn } from '#lib/laidIn.js';
import { px } from '#lib/motion.js';

/**
 * Where the page stands as what is found takes the list's place and gives it back, for a search that began in the bar
 * that stays, deep in the list. It moves in the one moment when nothing but the bare paper is in sight (useTurn),
 * so nobody sees it travel: what is found begins right under the header, and after it the film one was at stands
 * exactly where it stood. If another list was chosen meanwhile, that one begins under the header.
 * finds:   what is found is in sight;  fromBar: the search began in the bar
 * view:    which list it is (useTalksPage);  asked: the words whose answer stands there
 * place:   a ref to ListOrFound;  films: a ref to the list's films
 * Returns keep(), to be called right before the one is exchanged for the other.
 */
export function useFindsPlace({ finds, fromBar, view, asked, place, films }) {
  // The film one is at: { el, top, view }
  const film = useRef(null);
  const isOurs = useRef(false);
  const was = useRef(finds);
  const stop = useRef(null);
  useLayoutEffect(() => () => stop.current?.(), []);

  useLayoutEffect(() => {
    if (was.current === finds) return;
    was.current = finds;
    stop.current?.();
    if (finds) {
      isOurs.current = fromBar;
      if (!fromBar) return;
      const y = takePlace();
      if (y === undefined) toLine(place.current);
      else stop.current = goTo(y);
      return;
    }
    if (!isOurs.current) return;
    isOurs.current = false;
    const { el, top, view: seen } = film.current ?? {};
    film.current = null;
    const y = takePlace();
    if (el?.isConnected && seen === view) window.scrollBy({ top: el.getBoundingClientRect().top - top, behavior: 'instant' });
    else if (y !== undefined) stop.current = goTo(y);
    else films.current.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [finds, fromBar, view, place, films]);

  // The list comes back by its own light, with all that is in sight of it
  useLayoutEffect(() => {
    if (!finds) allThere();
  }, [finds]);

  // Other words, written while one was further down in what was found: that begins anew
  const last = useRef(asked);
  useLayoutEffect(() => {
    if (last.current === asked) return;
    const had = last.current;
    last.current = asked;
    if (had && asked && finds && place.current.getBoundingClientRect().top < underHeader() - 1) toLine(place.current);
  }, [asked, finds, place]);

  return () => {
    if (finds || !fromBar) return;
    // Come back to from the list of a subject chosen here, what stands there now isn't the list it began in
    film.current = null;
    if (window.history.state?.y !== undefined) return;
    const line = underHeader();
    const el = [...films.current.querySelectorAll('article')].find((article) => article.getBoundingClientRect().bottom > line);
    if (el) film.current = { el, top: el.getBoundingClientRect().top, view };
  };
}

/** How far under the header what is found begins, in px: near enough for nothing of the head to look out over it. */
const UNDER = 16;
const underHeader = () => px('--nav-h') + UNDER;

/** Goes there, or as soon as the page is long enough. Returns what stops it. */
function goTo(y) {
  window.scrollTo({ top: y, behavior: 'instant' });
  return Math.abs(window.scrollY - y) > 1 ? goBack(y, allThere) : null;
}

/** To where it is laid, whatever moves it just now (a sky that goes down). */
const toLine = (el) => window.scrollTo({ top: laidIn(el).y - underHeader(), behavior: 'instant' });
