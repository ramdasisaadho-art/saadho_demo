import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { afterTransitions } from '#lib/motion.js';

/** How near the screen's edges it comes. */
const EDGE = 8;

/** Where the words beside a button's sign stand; null where there are none. */
const wordsIn = (button) => {
  if (!button.textContent.trim()) return null;
  const range = document.createRange();
  range.selectNodeContents(button);
  const last = [...range.getClientRects()].at(-1);
  return last?.width ? last : null;
};

/**
 * The share panel's place and its way: out of the button that was pressed and back into it. All of it is CSS
 * transitions between two states (share-panel.css), so turned halfway it goes on from where it is; this measures
 * the button and says where in the panel it lies.
 *
 * panel:  a ref to the panel. In it, [data-from="sign"] and [data-from="word"] mark what comes from the button's own
 *         sign and word, [data-row] the row that lies over the button, [data-first] what the keyboard comes to
 * button: what was pressed;  isLine: it stands at a line of what is said, which the panel may lie over
 * onEnd:  it is back in the button
 * Returns { isOpen, close, turn }.
 */
export function useSharePanel(panel, { button, isLine, onEnd }) {
  const [isOpen, setOpen] = useState(false);
  const now = useRef({ isOpen: false, returns: true, at: null });

  /** Writes where the button lies in the panel. stay: the panel keeps its place on the page */
  const measure = useCallback(
    (stay) => {
      const el = panel.current;
      const by = button.getBoundingClientRect();
      // The button of a line the page has taken away: back to where it was
      if (!by.width) return;
      const set = (values) => Object.entries(values).forEach(([name, px]) => el.style.setProperty(`--${name}`, `${px.toFixed(2)}px`));
      const screen = document.documentElement.clientWidth;
      set({ screen });
      const row = el.querySelector('[data-row]');
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      const css = getComputedStyle(el);
      const sign = (button.querySelector('svg') ?? button).getBoundingClientRect();
      if (!stay) {
        const pad = parseFloat(getComputedStyle(row).paddingInlineEnd);
        // Beside other tools the button ends its row, and so does the panel; at a line its sign begins it
        const left = isLine ? sign.left - pad : by.right + pad - w;
        let top = by.top + by.height / 2 - row.offsetTop - row.offsetHeight / 2;
        // What is over and under it on the screen: the header, the bottom bar
        if (isLine) top = Math.max(parseFloat(css.scrollMarginTop), Math.min(window.innerHeight - parseFloat(css.scrollMarginBottom) - h, top));
        now.current.at = { x: Math.max(EDGE, Math.min(screen - w - EDGE, left)) + window.scrollX, y: top + window.scrollY };
        set(now.current.at);
      }
      const x = now.current.at.x - window.scrollX;
      const y = now.current.at.y - window.scrollY;
      set({ 'by-top': by.top - y, 'by-left': by.left - x, 'by-right': x + w - by.right, 'by-bottom': y + h - by.bottom });
      el.style.setProperty('--by-w', by.width / w);
      el.style.setProperty('--by-h', by.height / h);
      const to = el.querySelector('[data-from="sign"]');
      // Where it is laid, not where it is on its way
      let [left, top] = [0, 0];
      for (let part = to; part && part !== el; part = part.offsetParent) [left, top] = [left + part.offsetLeft, top + part.offsetTop];
      set({ 'sign-x': sign.left + sign.width / 2 - x - left - to.offsetWidth / 2, 'sign-y': sign.top + sign.height / 2 - y - top - to.offsetHeight / 2 });
      const word = wordsIn(button);
      const said = el.querySelector('[data-from="word"]');
      if (word && said) {
        set({ 'word-x': word.left - x, 'word-y': word.top - y });
        const { font, letterSpacing } = getComputedStyle(button);
        Object.assign(said.style, { font, letterSpacing, lineHeight: `${word.height}px` });
      }
    },
    [panel, button, isLine],
  );

  const go = useCallback((open) => {
    now.current.isOpen = open;
    now.current.wasOpen = true;
    setOpen(open);
  }, []);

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
    };
  }, [panel, button, isLine, measure, go]);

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
    const resize = () => measure();
    document.addEventListener('pointerdown', elsewhere, true);
    document.addEventListener('focusin', elsewhere);
    window.addEventListener('keydown', key, true);
    window.addEventListener('resize', resize);
    return () => {
      document.removeEventListener('pointerdown', elsewhere, true);
      document.removeEventListener('focusin', elsewhere);
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('resize', resize);
    };
  }, [isOpen, panel, button, close, measure]);

  return { isOpen, close, turn };
}
