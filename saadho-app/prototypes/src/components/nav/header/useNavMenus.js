import { useCallback, useEffect, useRef, useState } from 'react';
import { useDismiss } from '../../../lib/hooks.js';
import { cx } from '../../../lib/cx.js';

/* Hover intent: deliberate pauses (not animation timings), so a pointer passing over
   the bar doesn't flash panels open, and a slip off the edge doesn't snap one shut */
const HOVER_OPEN_MS = 140;
const HOVER_CLOSE_MS = 240;

/**
 * Which of the header's panels or cards is open (one at a time: a section's key,
 * 'donate', 'account' or 'signin'), and the wiring that opens and closes them.
 *
 *   Hover intent: a short pause before opening (none when moving from one open panel
 *   to another), a longer one before closing. Touch and pen taps go to the links.
 *   Keyboard: focusing an item opens it; Tab continues into its panel.
 *   A click outside, or Esc, closes.
 *
 * rootRef:   the header (clicks outside it close).
 * panelKeys: the keys whose panels share the sheet (moving between them is instant).
 *
 * Returns { openKey, close, toggle, itemProps }. itemProps(key, options) gives an item
 * its class (nav__item, plus is-open) and handlers:
 *   className  extra classes for the item
 *   form       the item holds a form: its button opens it (not focus), and a step
 *              swapping inside it may drop focus for a moment, so only focus truly
 *              moving elsewhere closes it
 *   holdOpen   () => true while the item must not fold away on hover-out
 */
export function useNavMenus(rootRef, { panelKeys }) {
  const [openKey, setOpenKey] = useState(null);
  const timer = useRef(null);

  const close = useCallback(() => setOpenKey(null), []);
  useDismiss(rootRef, openKey !== null, close);
  useEffect(() => () => clearTimeout(timer.current), []);

  const panelOpen = panelKeys.includes(openKey);

  const hoverOpen = (key) => (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpenKey(key), panelOpen ? 0 : HOVER_OPEN_MS);
  };
  const hoverClose = (e) => {
    if (e.pointerType !== 'mouse') return;
    // Never fold away a form someone is typing into; a click outside or Esc closes it
    const typing = document.activeElement?.matches('input, select, textarea');
    if (typing && e.currentTarget.contains(document.activeElement)) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpenKey(null), HOVER_CLOSE_MS);
  };
  const focusOpen = (key) => () => {
    clearTimeout(timer.current);
    setOpenKey(key);
  };
  const closeIf = (key) => setOpenKey((k) => (k === key ? null : k));
  const blurClose = (key) => (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) closeIf(key);
  };
  const blurCloseForm = (key) => (e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closeIf(key);
  };
  const toggle = (key) => () => {
    clearTimeout(timer.current);
    setOpenKey((k) => (k === key ? null : key));
  };

  const itemProps = (key, { className, form = false, holdOpen } = {}) => ({
    className: cx('nav__item', className, openKey === key && 'is-open'),
    onPointerEnter: hoverOpen(key),
    onPointerLeave: holdOpen
      ? (e) => {
          if (!holdOpen()) hoverClose(e);
        }
      : hoverClose,
    onFocus: form ? undefined : focusOpen(key),
    onBlur: form ? blurCloseForm(key) : blurClose(key),
  });

  return { openKey, close, toggle, itemProps };
}
