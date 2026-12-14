import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './motion.js';

/*
  Going to a section of this page from anywhere in it (a link in an answer: RichText's
  { text, section }), never by the address: the app routes on the hash, so a #section link
  would change the page. The page's section navigator, when it has one, takes the jump
  (useSectionJumpRequests), so the head lands just under its bar and the bar names where the
  page is going, as when one of its own names is chosen. Without one, the section is
  scrolled to under the header (its scroll-margin, section.css) and its heading focused.
  One event on window, so neither side knows the other's parts.
*/

const JUMP = 'saadho:section-jump';

/** Scrolls to the section with this id and moves focus to its heading. */
export function jumpToSection(id) {
  const asked = new CustomEvent(JUMP, { detail: { id }, cancelable: true });
  // Cancelled: a navigator took it
  if (!window.dispatchEvent(asked)) return;
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  const heading = document.getElementById(section.getAttribute('aria-labelledby')) ?? section;
  if (heading.tabIndex < 0 && !heading.hasAttribute('tabindex')) heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

/**
 * Takes jumps asked for with jumpToSection: `take(id)` returns true when it has gone there
 * (a section it knows), false to leave it to the plain scroll.
 */
export function useSectionJumpRequests(take) {
  const latest = useRef(take);
  useEffect(() => {
    latest.current = take;
  });
  useEffect(() => {
    const on = (e) => {
      if (latest.current(e.detail.id)) e.preventDefault();
    };
    window.addEventListener(JUMP, on);
    return () => window.removeEventListener(JUMP, on);
  }, []);
}
