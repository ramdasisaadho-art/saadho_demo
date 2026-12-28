/*
  The painting of the talks' head (FindDaybreak.jsx) comes up by its light once the whole of it is there, never from the top down.
  Talks.astro writes this into the page before the head, so nothing of it is painted sooner, and it waits for no other script. Until
  then <html> has data-dawns (find-daybreak.css). Without script the painting is simply there.
*/

{
  const root = document.documentElement;
  const ends = ['load', 'error'];
  const comes = () => delete root.dataset.dawns;
  const isThere = ({ target }) => {
    if (!target.matches?.('.find-daybreak__dawn img')) return;
    ends.forEach((end) => document.removeEventListener(end, isThere, true));
    target.decode().then(comes, comes);
  };
  root.dataset.dawns = '';
  // An image's own events don't rise to the page, but they pass it on their way down
  ends.forEach((end) => document.addEventListener(end, isThere, true));
}
