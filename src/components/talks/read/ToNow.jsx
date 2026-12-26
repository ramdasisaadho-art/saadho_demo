import { createPortal } from 'react-dom';
import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import './to-now.css';

/**
 * The way back to what is being said, for a design whose reader is elsewhere in the words. It stands under the film that
 * stays, on the same paper, and what is read makes room for it (--film-foot, talk-page.css), so it lies over nothing.
 * Where the film doesn't stay, or is still large, at the page's beginning, there is none.
 * isOn:  what is being said is out of sight (useInSight's isAway);  onClick: its back()
 * words, page: as the design is given them (README.md)
 */
export function ToNow({ isOn, words, page, onClick }) {
  const isShown = isOn && page.isLow;
  return (
    useHydrated() &&
    page.sill.current &&
    createPortal(
      <button type="button" className={cx('to-now t-body-s', isShown && 'is-on')} inert={!isShown} onClick={onClick}>
        <Ornament name="flame" />
        {words.toNow}
      </button>,
      page.sill.current,
    )
  );
}
