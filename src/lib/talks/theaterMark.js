/* A talk's own address with a mark says that its theater is open: /talks/<talk>?theater. The list writes it as one goes there from a card
   (sections/Talks/theater/step.js); the talk's page opens so. */
const MARK = 'theater';

export const theaterAddress = (id) => `/talks/${id}?${MARK}`;

/** search: the part of an address from its ? on */
export const isTheater = (search) => new URLSearchParams(search).has(MARK);

/**
 * The talk's own page, built where the list's step into the theater was: a reload there. For the browser the steps before it are still
 * this page's, and it would only change the address. So the page of that address is asked for. For an effect.
 */
export function leaveForList() {
  if (!window.history.state?.under) return undefined;
  const { pathname } = window.location;
  const stepped = () => window.location.pathname !== pathname && window.location.reload();
  window.addEventListener('popstate', stepped);
  return () => window.removeEventListener('popstate', stepped);
}

/** The theater is closed on the talk's own page: the address says so no more. */
export function takeMarkOff() {
  if (!isTheater(window.location.search)) return;
  const address = new URL(window.location);
  address.searchParams.delete(MARK);
  window.history.replaceState(window.history.state, '', address);
  // From here on it is a page like others, whose place the browser keeps
  window.history.scrollRestoration = 'auto';
}
