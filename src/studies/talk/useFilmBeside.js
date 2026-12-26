import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** How wide the film is in the margin: 200 high, the least YouTube asks for. */
const BESIDE_W = 356;
const BESIDE_H = (BESIDE_W * 9) / 16;
/** The words are this far under where the film's foot will be, as it goes. */
const NEAR = 40;
/** And it is home again only once they are this much further down, so that it doesn't go to and fro on the edge. */
const BAND = 48;

/**
 * The film goes with one who reads: from its place over the words it comes small into the margin, and home again.
 * It never changes its place in the page's elements, so it plays on. In the margin it is `sticky`: the browser holds
 * it there, and no script runs as the page scrolls. The movement is one transform, from where it is seen to where
 * it will be, and so it can be turned halfway.
 * page:  { root, film }, as a design is given them;  words: a ref to what is read, right under the film's place; its first
 *        child marks its top
 * isOn:  there is a margin, and someone reads
 * plays: YouTube's player is in its place. It is then drawn small and keeps its size: given another one it is black for a
 *        moment. A still takes the size it is seen in, and so does the sign on it
 * Returns { isBeside, through(change, takes) }: a change that moves the whole page at once (its text opens, or folds), and
 * the film goes in one movement from where it was seen before it to where it is after. takes: the page then goes on to
 * where one reads, for so many ms, and the film goes there ahead of it.
 * The page's class holds the film's place as `sticky` while isBeside (read-text.css).
 */
export function useFilmBeside(page, words, { isOn, plays }) {
  // An object, so that the film can be moved while it stays what it is
  const [answer, set] = useState({ isBeside: false });
  const { isBeside } = answer;
  const now = useRef({ isBeside, isOn, plays, isHeld: false, from: null, moves: null });
  Object.assign(now.current, { isOn, plays });

  /** from: where the film was seen; null, and it is there at once */
  const go = useCallback((to, from) => {
    Object.assign(now.current, { isBeside: to, from });
    set({ isBeside: to });
  }, []);

  // How far the words have come up says which it is
  const edge = useCallback(() => parseFloat(token('--nav-h')) + 20 + BESIDE_H + NEAR, []);
  const decide = useCallback(() => {
    const { isOn, isBeside } = now.current;
    return isOn && words.current.getBoundingClientRect().top < edge() + (isBeside ? BAND : 0);
  }, [words, edge]);

  // Where it rests: at home nothing is said of it; in the margin, its size, how far along, and what it left free
  const rest = useCallback(() => {
    const [place, root] = [page.film.current, page.root.current];
    // As the page is first drawn what is round this isn't there yet, and the film is at home
    if (!root) return;
    place.style.cssText = '';
    root.style.removeProperty('--film-row');
    if (!now.current.isBeside) return;
    const { width, height, left } = place.getBoundingClientRect();
    const { plays } = now.current;
    const end = root.getBoundingClientRect().right - parseFloat(getComputedStyle(root).paddingRight);
    root.style.setProperty('--film-row', `${height}px`);
    // Corners that are drawn small are made larger
    place.style.setProperty('--film-r', `calc(var(--r-sm) * ${plays ? width / BESIDE_W : 1})`);
    Object.assign(place.style, {
      width: `${plays ? width : BESIDE_W}px`,
      marginLeft: `${end - BESIDE_W - left}px`,
      transformOrigin: '0 0',
      transform: plays ? `scale(${BESIDE_W / width})` : 'none',
      // It takes no more of the page than is seen of it, and leaves with the tools under it at the end of the text
      marginBottom: `${plays ? BESIDE_H - height : 0}px`,
    });
  }, [page.film, page.root]);

  useLayoutEffect(() => {
    const { from, moves } = now.current;
    const place = page.film.current;
    moves?.cancel();
    rest();
    if (!from || prefersReducedMotion()) return;
    const to = place.getBoundingClientRect();
    const small = getComputedStyle(place).transform;
    const scale = small === 'none' ? 1 : new DOMMatrix(small).a;
    const isUnseen = from.bottom < 0 || from.top > window.innerHeight;
    now.current.moves = place.animate(
      isUnseen
        ? [{ opacity: 0, translate: '0 -24px' }, { opacity: 1, translate: '0 0' }]
        : [
            { transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${(from.width / to.width) * scale})` },
            { transformOrigin: '0 0', transform: `translate(0px, 0px) scale(${scale})` },
          ],
      { duration: ms('--dur-unfold'), easing: token('--ease-unfold') },
    );
  }, [answer, page.film, rest]);

  // The player comes in place of the still, or goes, where it stands
  useLayoutEffect(rest, [plays, rest]);

  // The words passing a line is watched for: nothing is measured as the page scrolls
  useEffect(() => {
    if (!isOn) {
      // The window has become too narrow for a margin
      if (now.current.isBeside && !now.current.isHeld) go(false, null);
      return;
    }
    let isFirst = true;
    const passed = () => {
      const to = decide();
      if (to !== now.current.isBeside && !now.current.isHeld) flushSync(() => go(to, isFirst ? null : page.film.current.getBoundingClientRect()));
      isFirst = false;
    };
    const watch = () => {
      const lines = [0, BAND].map((more) => {
        const io = new IntersectionObserver(passed, {
          // Under the screen counts as in it: from there it may be passed in one jump
          rootMargin: `${-Math.round(edge() + more)}px 0px 99999px 0px`,
        });
        io.observe(words.current.firstElementChild);
        return io;
      });
      return () => lines.forEach((io) => io.disconnect());
    };
    let end = watch();
    // Another width: it is put right where it is, and the header may be another height
    const around = page.root.current;
    let width = around.clientWidth;
    const sized = new ResizeObserver(() => {
      if (around.clientWidth === width) return;
      width = around.clientWidth;
      end();
      now.current.moves?.cancel();
      rest();
      end = watch();
    });
    sized.observe(around);
    return () => {
      end();
      sized.disconnect();
    };
  }, [isOn, edge, decide, go, rest, words, page.root, page.film]);

  // Another design takes the page
  useEffect(() => {
    const [place, root] = [page.film.current, page.root.current];
    return () => {
      place.style.cssText = '';
      root.style.removeProperty('--film-row');
    };
  }, [page.film, page.root]);

  const arrives = useRef(0);
  const through = useCallback(
    (change, takes = 0) => {
      const from = page.film.current.getBoundingClientRect();
      clearTimeout(arrives.current);
      now.current.isHeld = true;
      change();
      flushSync(() => go(now.current.isOn && (takes > 0 || decide()), from));
      const arrived = () => {
        now.current.isHeld = false;
        const to = decide();
        // The reader's own hand has stopped it on the way
        if (to !== now.current.isBeside) go(to, page.film.current.getBoundingClientRect());
      };
      if (takes) arrives.current = setTimeout(arrived, takes + 100);
      else now.current.isHeld = false;
    },
    [page.film, decide, go],
  );
  useEffect(() => () => clearTimeout(arrives.current), []);
  return { isBeside, through };
}
