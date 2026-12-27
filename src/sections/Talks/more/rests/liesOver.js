/** It is held to the screen, with what it is in: the header, the bar that stays. */
function stays(el) {
  for (let at = el; at; at = at.parentElement) if (['fixed', 'sticky'].includes(getComputedStyle(at).position)) return true;
  return false;
}

/** A menu that is closed is there too, out of sight: what it opens says all the while that it is open. */
const isSeen = (el) => !el.closest('[inert]') && el.checkVisibility({ visibilityProperty: true });

/**
 * Whether something lies open over the page: a sheet, the theater, or what was opened from something that stays on the screen (a menu, the
 * years or the subjects in the bar), or a field there that one is about to type in. What opens in its place on the page, as a
 * card or the footer's links do, doesn't.
 */
export const liesOver = () => [...document.querySelectorAll('dialog[open], [role="dialog"], [aria-expanded="true"], input:focus')].some((el) => el.matches('dialog') || (isSeen(el) && stays(el)));
