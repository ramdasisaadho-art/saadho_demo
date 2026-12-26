import { useCallback, useId, useRef, useState } from 'react';
import { afterTransitions } from '#lib/motion.js';

/**
 * Questions of which one is open at a time, the first from the start.
 * folds: its own press folds it again; false: one is always open
 * Returns:
 *   open         the number of the one that is open; null: none is
 *   partsOf(i)   { button, paper }: the props of the question's button, and of what unfolds under it
 */
export function useAsked({ folds = true } = {}) {
  const [open, setOpen] = useState(0);
  const id = useId();
  const papers = useRef([]);
  const turn = useCallback((i, button) => {
    setOpen((now) => (now === i && folds ? null : i));
    // One over it that folds draws it up, perhaps out of sight: then the page comes after it (scroll-margin, in the CSS)
    requestAnimationFrame(() => afterTransitions(papers.current[i].parentElement.parentElement, (one) => one.transitionProperty === 'grid-template-rows').then(() => button.scrollIntoView({ block: 'nearest', behavior: 'smooth' })));
  }, [folds]);
  const partsOf = (i) => ({
    button: { type: 'button', 'aria-expanded': open === i, 'aria-controls': `${id}-${i}`, 'aria-disabled': (!folds && open === i) || undefined, onClick: (e) => turn(i, e.currentTarget) },
    paper: { id: `${id}-${i}`, ref: (el) => void (papers.current[i] = el), inert: open !== i },
  });
  return { open, partsOf };
}
