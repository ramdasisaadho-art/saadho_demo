/*
  Breakpoints that script needs to know about.
*/

/**
 * Narrow screens always use the navigation's compact layout (logo · ☰, the phone menu and
 * the bottom bar). This is its only definition: useNavLayout combines it with whether the
 * full header fits, and the CSS follows the result (data-nav-layout on <html>), not a
 * media query of its own.
 */
export const NAV_COMPACT = '(max-width: 1023px)';
