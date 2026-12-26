/* A link from one talk's study page to another's keeps what is chosen on it, so that a design can be tried by going on
   from talk to talk. What the address says of the one talk (a moment, what was searched for) stays behind. */

const OWN = ['t', 'q', 'play'];

export function keepChoices() {
  const keep = (e) => {
    const link = e.target.closest?.('a[href^="/study/talks/"]');
    if (!link) return;
    const url = new URL(link.href);
    for (const [key, value] of new URLSearchParams(window.location.search)) {
      if (!OWN.includes(key) && !url.searchParams.has(key)) url.searchParams.set(key, value);
    }
    link.href = url;
  };
  document.addEventListener('click', keep, true);
  return () => document.removeEventListener('click', keep, true);
}
