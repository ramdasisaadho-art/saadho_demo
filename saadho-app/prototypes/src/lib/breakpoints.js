/*
  Breakpoints that script needs to know about.
*/

/**
 * Narrow screens always use the navigation's compact layout (logo · Sign in · ☰, the phone menu and
 * the bottom bar). This is its only definition: useNavLayout combines it with whether the
 * full header fits, and the CSS follows the result (data-nav-layout on <html>), not a
 * media query of its own.
 */
export const NAV_COMPACT = '(max-width: 1023px)';

/** Matches the stacked Satsang hero and its bottom-aligned sheets. */
export const SATSANG_STACKED = '(max-width: 860px) and (min-height: 521px), (max-width: 600px)';

/**
 * Wide enough for a schedule's batches to stand side by side (components/program/schedule),
 * so none is hidden behind a choice; narrower, they are chosen with tabs.
 */
export const SCHEDULE_SPREAD = '(min-width: 880px)';

/**
 * Wide enough for a faq's index of questions and the sheet with the chosen answer to stand
 * side by side (components/program/faq/FaqIndex); narrower, the sheet opens under its question.
 */
export const FAQ_INDEX_SPREAD = '(min-width: 960px)';
