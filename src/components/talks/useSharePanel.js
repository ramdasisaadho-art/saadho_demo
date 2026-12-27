import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { afterTransitions, ms, token } from '#lib/motion.js';

/** How near the screen's edges it comes. */
const EDGE = 8;
/** How far under the button's top its paper begins: clear of the title over it. */
const DOWN = 6;
/** What stands nearer than this to its paper's foot is given up too. */
const CLEAR = 14;

/** Where the words beside a button's sign stand; null where there are none. */
const wordsIn = (button) => {
  if (!button.innerText.trim()) return null;
  const range = document.createRange();
  range.selectNodeContents(button);
  const last = [...range.getClientRects()].at(-1);
  return last?.width ? last : null;
};

/** Where the middle of a part's left edge is laid in the panel, however far it is on its way. */
const laidAt = (part, panel) => {
  let [x, y] = [0, part.offsetHeight / 2];
  for (let at = part; at && at !== panel; at = at.offsetParent) [x, y] = [x + at.offsetLeft, y + at.offsetTop];
  return [x, y];
};

/**
 * What an element of the page does under the panel: null, nothing; else the keyframe it goes to.
 * data-yields says how it gives way: by light, as a whole; "small", the same, but only while it is no taller than the panel;
 * "lines", a long text, which keeps the whole lines of it that stand clear (those over the panel, when there are both).
 */
const yieldOf = (el, place) => {
  const at = el.getBoundingClientRect();
  const how = el.dataset.yields;
  if (!at.width || at.bottom <= place.top || at.top >= place.bottom + CLEAR || at.right <= place.left || at.left >= place.right) return null;
  if (how === 'small' && at.height > place.bottom - place.top) return null;
  if (how === 'lines') {
    const words = el.querySelector('p') ?? el;
    const line = parseFloat(getComputedStyle(words).lineHeight);
    const { top, bottom } = words.getBoundingClientRect();
    const over = Math.floor((place.top - top) / line) * line;
    const under = Math.floor((bottom - place.bottom - CLEAR) / line) * line;
    if (over > 0) return { clipPath: `inset(0 0 ${at.bottom - top - over}px 0)` };
    if (under > 0) return { clipPath: `inset(${bottom - under - at.top}px 0 0 0)` };
  }
  return { opacity: 0 };
};

/**
 * What of the page the panel would cover a half of gives way while it is open ([data-yields]), as the words of a hero do
 * for a form: nothing is ever cut in two.
 * button: what was pressed. What holds it stays: a design may have laid all it shows over the page from there
 * Returns yields(place, atOnce): place is where the panel lies, null once it folds; atOnce: what it covers is passing by
 */
const makeYield = (button) => {
  const given = new Map();
  return (place, atOnce) => {
    const timing = { duration: atOnce ? 0 : ms('--dur'), easing: token('--ease-tone'), fill: 'both' };
    for (const el of place ? document.querySelectorAll('[data-yields]') : given.keys()) {
      const was = given.get(el);
      const to = place && !(el.contains(button) && el.dataset.yields !== 'lines') ? yieldOf(el, place) : null;
      const goal = JSON.stringify(to);
      if (goal === (was?.goal ?? 'null')) continue;
      if (to) {
        const from = 'clipPath' in to ? { clipPath: 'inset(0)' } : { opacity: 1 };
        given.set(el, { goal, way: el.animate([from, to], timing) });
        was?.way.cancel();
      } else {
        given.delete(el);
        if (atOnce) was.way.cancel();
        else {
          was.way.reverse();
          was.way.finished.then(() => was.way.cancel(), () => {});
        }
      }
    }
  };
};

/**
 * The share panel's place and its way: out of the button that was pressed and back into it. All of it is CSS
 * transitions between two states (share-panel.css), so turned halfway it goes on from where it is; this measures
 * the button and says where in the panel it lies. It stands on the edges of the column the button is in
 * ([data-share-in]), as far beyond them as --bleed. Where nothing scrolls (data-share-in="screen", a sheet over the page) it keeps
 * within the window: as low as at any button, or up from the window's foot.
 *
 * panel:  a ref to the panel. In it, .share-panel__sign-place and .share-panel__title are what comes from the button's own
 *         sign and word, [data-first] what the keyboard comes to
 * button: what was pressed;  isLine: it stands at a line of what is said, which the panel may lie over
 * onEnd:  it is back in the button
 * Returns { isOpen, close, turn }.
 */
export function useSharePanel(panel, { button, isLine, onEnd }) {
  const [isOpen, setOpen] = useState(false);
  const now = useRef({ isOpen: false, returns: true, at: null });
  const [yields] = useState(() => makeYield(button));

  /** Writes where the button lies in the panel. stay: the panel keeps its place on the page */
  const measure = useCallback(
    (stay) => {
      const el = panel.current;
      const by = button.getBoundingClientRect();
      // The button of a line the page has taken away: back to where it was
      if (!by.width) return;
      const set = (values) => Object.entries(values).forEach(([name, px]) => el.style.setProperty(`--${name}`, `${px.toFixed(2)}px`));
      const screen = document.documentElement.clientWidth;
      const within = button.closest('[data-share-in]') ?? document.body;
      const column = within.getBoundingClientRect();
      set({ screen, column: column.width });
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      const css = getComputedStyle(el);
      const sign = (button.querySelector('svg') ?? button).getBoundingClientRect();
      const [signX, signY] = laidAt(el.querySelector('.share-panel__sign-place'), el);
      if (!stay) {
        const bleed = parseFloat(css.getPropertyValue('--bleed'));
        // Beside other tools the button ends its row, and the panel its column; at a line its sign begins it
        const last = column.right + bleed - w;
        const left = isLine ? Math.max(column.left - bleed, Math.min(last, sign.left - signX)) : last;
        let top = by.top + DOWN;
        // What is over and under it on the screen: the header, the bottom bar
        if (isLine) {
          top = sign.top + sign.height / 2 - signY;
          top = Math.max(parseFloat(css.scrollMarginTop), Math.min(window.innerHeight - parseFloat(css.scrollMarginBottom) - h, top));
        } else if (within.dataset.shareIn === 'screen') top = Math.max(EDGE, Math.min(window.innerHeight - EDGE - h, top));
        now.current.at = { x: Math.max(EDGE, Math.min(screen - w - EDGE, left)) + window.scrollX, y: top + window.scrollY };
        set(now.current.at);
      }
      const x = now.current.at.x - window.scrollX;
      const y = now.current.at.y - window.scrollY;
      now.current.place = { top: y, left: x, right: x + w, bottom: y + h };
      set({ 'by-top': by.top - y, 'by-left': by.left - x, 'by-right': x + w - by.right, 'by-bottom': y + h - by.bottom });
      el.style.setProperty('--by-w', by.width / w);
      el.style.setProperty('--by-h', by.height / h);
      set({ 'sign-x': sign.left - x - signX, 'sign-y': sign.top + sign.height / 2 - y - signY });
      const word = wordsIn(button);
      if (word) {
        const [wordX, wordY] = laidAt(el.querySelector('.share-panel__title'), el);
        set({ 'word-x': word.left - x - wordX, 'word-y': word.top + word.height / 2 - y - wordY });
      }
    },
    [panel, button, isLine],
  );

  const go = useCallback((open) => {
    now.current.isOpen = open;
    now.current.wasOpen = true;
    yields(open ? now.current.place : null);
    setOpen(open);
  }, [yields]);

  /** returns: the focus goes back to the button */
  const close = useCallback(
    (returns = true) => {
      if (!now.current.isOpen) return;
      now.current.returns = returns;
      measure(true);
      go(false);
    },
    [measure, go],
  );
  /** Pressed again, on its way back or not. */
  const turn = useCallback(() => (now.current.isOpen ? close() : go(true)), [close, go]);

  useLayoutEffect(() => {
    const el = panel.current;
    // Over whatever a design of the page lifts
    el.showPopover?.();
    measure();
    button.dataset.shares = '';
    button.setAttribute('aria-expanded', 'true');
    now.current.byKeys = button.matches(':focus-visible');
    // It lies in the button first, at once; from there its transitions begin
    el.getBoundingClientRect();
    el.dataset.laid = '';
    go(true);
    if (!isLine) el.scrollIntoView({ block: 'nearest' });
    return () => {
      delete button.dataset.shares;
      button.setAttribute('aria-expanded', 'false');
      yields(null);
    };
  }, [panel, button, isLine, measure, go, yields]);

  // The keyboard comes to what is wanted first. After a mouse the panel has the focus, so nothing is ringed
  useLayoutEffect(() => {
    const el = panel.current;
    if (!isOpen || el.contains(document.activeElement)) return;
    (now.current.byKeys ? el.querySelector('[data-first]') : el).focus({ preventScroll: true });
  }, [isOpen, panel]);

  // Back in the button
  useEffect(() => {
    if (isOpen || !now.current.wasOpen) return undefined;
    let isLeft = false;
    afterTransitions(panel.current).then(() => {
      if (isLeft || now.current.isOpen) return;
      delete button.dataset.shares;
      if (now.current.returns) button.focus({ preventScroll: true, focusVisible: now.current.byKeys });
      onEnd();
    });
    return () => {
      isLeft = true;
    };
  }, [isOpen, panel, button, onEnd]);

  // A press elsewhere and Esc close it; the page is free all the while
  useEffect(() => {
    if (!isOpen) return undefined;
    const elsewhere = (e) => !panel.current.contains(e.target) && close(false);
    const key = (e) => {
      if (e.key === 'Tab') {
        const stops = [...panel.current.querySelectorAll('button, a, input')];
        const on = stops.indexOf(document.activeElement);
        now.current.byKeys = true;
        if (on === 0 && e.shiftKey) {
          e.preventDefault();
          close();
        } else if (on === stops.length - 1 && !e.shiftKey) {
          // It stands at the page's end, but it is the button's: the browser goes on from there
          delete button.dataset.shares;
          button.focus({ preventScroll: true });
          requestAnimationFrame(() => {
            if (panel.current) button.dataset.shares = '';
          });
        }
      }
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      close();
    };
    const resize = () => {
      measure();
      yields(now.current.place);
    };
    // What is said goes by under the paper
    const scroll = (e) => {
      if (e.target === document || panel.current.contains(e.target)) return;
      yields(now.current.place, true);
    };
    // It grows when the link could not be copied
    const grown = new ResizeObserver(() => {
      measure(true);
      yields(now.current.place);
    });
    grown.observe(panel.current);
    document.addEventListener('pointerdown', elsewhere, true);
    document.addEventListener('focusin', elsewhere);
    window.addEventListener('keydown', key, true);
    window.addEventListener('resize', resize);
    document.addEventListener('scroll', scroll, { capture: true, passive: true });
    return () => {
      grown.disconnect();
      document.removeEventListener('pointerdown', elsewhere, true);
      document.removeEventListener('focusin', elsewhere);
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('resize', resize);
      document.removeEventListener('scroll', scroll, { capture: true });
    };
  }, [isOpen, panel, button, close, measure, yields]);

  return { isOpen, close, turn };
}
