/* A talk's own address with a mark says that its theater is open: /talks/<talk>?theater. A page of other talks writes it as one goes there from
   one of them (components/talks/theater/step.js); the talk's page opens so. */
const MARK = 'theater';

/** asked: { q, at }, the words that were searched for and the second they are said at, or null: …?theater&t=101&q=bhakti, as the talk's page reads them */
export const theaterAddress = (id, asked) => `/talks/${id}?${MARK}${asked ? `&t=${asked.at}&q=${encodeURIComponent(asked.q)}` : ''}`;

/** search: the part of an address from its ? on */
export const isTheater = (search) => new URLSearchParams(search).has(MARK);

/** The theater is closed on the talk's own page: the address says so no more, nor what was looked for in it. */
export function takeMarkOff() {
  if (!isTheater(window.location.search)) return;
  const address = new URL(window.location);
  [MARK, 't', 'q'].forEach((name) => address.searchParams.delete(name));
  window.history.replaceState(window.history.state, '', address);
  // From here on it is a page like others, whose place the browser keeps
  window.history.scrollRestoration = 'auto';
}
