import { leadsBack } from '../../theater/step.js';
import './from-theater.css';

/*
  From one talk's theater to the next one's, which is another page. That page would open by day, with its film where a talk's page has it,
  and only then would the theater be there: the film would go down and up again. So the page that is left says where its film stood; the
  next one, before it is first seen, is only the theater's ground, with its film in that same place (from-theater.css); and its theater opens
  round it (useEvening.js).
  Where the first theater lay over a page one is to come back to, the next one is told so too (../../theater/step.js, `leadsBack`).
*/
const KEY = 'saadho-theater';
const MARK = 'fromTheater';
/** So long the theater may take to be there, in ms. Then the page is shown as it is. */
const PATIENCE = 6000;

/** The theater is about to be left for another. film: where its film stands;  to: the path of the page it leads to */
export function keepTheater(film, to) {
  const { left, top, width } = film.getBoundingClientRect();
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ left, top, width, window: [innerWidth, innerHeight].join(), ...(leadsBack() && { back: to }) }));
  } catch {
    // The page opens by day
  }
}

/**
 * For the head of a talk's page, before anything of it is seen. And one that is come back to where a theater was open over another page, which the
 * browser hasn't kept, is nothing to stop at: that page is asked for at once.
 */
export const FROM_THEATER = `try {
  const { window: size, back, ...film } = JSON.parse(sessionStorage.getItem('${KEY}')) ?? {};
  sessionStorage.removeItem('${KEY}');
  const root = document.documentElement;
  if (back === location.pathname) history.replaceState({ ...history.state, leadsBack: true }, '');
  if (new URLSearchParams(location.search).has('theater') && size === [innerWidth, innerHeight].join()) {
    for (const [side, px] of Object.entries(film)) root.style.setProperty('--from-theater-' + side, px + 'px');
    root.dataset.${MARK} = 'waits';
    setTimeout(() => root.dataset.${MARK} === 'waits' && delete root.dataset.${MARK}, ${PATIENCE});
  }
} catch {}
if (history.state?.leadsBack && history.state.theater && performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
  document.documentElement.style.visibility = 'hidden';
  addEventListener('popstate', () => {
    history.scrollRestoration = 'manual';
    location.reload();
  });
  history.back();
}`;

/** Where the film stands on the screen, if this page has come so and waits for its theater, which opens now. */
export function takeFromTheater(film) {
  const root = document.documentElement;
  if (root.dataset[MARK] !== 'waits') return null;
  const { left, top, width } = film.getBoundingClientRect();
  root.dataset[MARK] = 'opens';
  return { left, top, width };
}
