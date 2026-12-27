/*
  Breakpoints that script needs to know about.
*/

/* TODO(code, mid): widths that script asks for stand as text outside of this file: a phone, 599px or 600px, in sections/Talks/bar/{BarPebble.jsx, usePebbleShape.js (width < 600),
   SearchOnPaper.jsx, SearchPaperFound.jsx}, studies/talks/SearchPaper.jsx and playground/subjects/useRest.js; one column, 699px or 700px, in sections/Talks/useTalksPage.js,
   playground/list-foot/useListHere.js and four of studies/talks. Add PHONE and ONE_COLUMN here. useMediaQuery('(prefers-reduced-motion: reduce)') is written out eight times too: a useStill(). */
/**
 * Narrow screens always use the navigation's compact layout (logo · Sign in · ☰, the phone menu and
 * the bottom bar). This is its only definition: useNavLayout combines it with whether the
 * full header fits, and the CSS follows the result (data-nav-layout on <html>), not a
 * media query of its own.
 */
export const NAV_COMPACT = '(max-width: 1023px)';

/**
 * A phone on its side: too short a screen to give up its foot, so the bottom bar steps aside
 * (the menu holds every shortcut) and the header's ☰ is the way into the menu. The bar's CSS
 * asks the same, as `(max-height: 520px)`.
 */
export const TABBAR_HIDDEN = '(max-height: 520px)';

/**
 * A screen held upright and narrow: a page's opening sets its words lower (page-hero.css), and a
 * form's sheet stands at the foot of the screen, where a finger can pull it down. Their CSS asks
 * the same.
 */
export const STACKED = '(max-width: 860px) and (min-height: 521px), (max-width: 600px)';
