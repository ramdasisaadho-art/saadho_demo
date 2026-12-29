/*
  A page that isn't about the talks, and that a theater was open over (step.js, `leadsBack`), may be built anew before one is back on it: the theater was
  loaded again, or the browser hasn't kept the page. It then stands where it was left: with its video where that was on the screen, whatever above it is
  open no more. SiteLayout writes this into every page, after what is on it. It does something only where its step says so, `left`.
*/
{
  const { left, y, ...state } = history.state ?? {};
  const film = left && document.querySelector(`.talk-film[data-talk="${CSS.escape(left.film)}"]`);
  if (film) {
    // Forward leads into the theater again. What has it may be too far down to have woken (client:visible), and hears nothing: then the talk's own page has it
    addEventListener('popstate', () => history.state?.theater && film.closest('astro-island[ssr]') && location.reload());
    if (history.scrollRestoration === 'manual') {
      history.replaceState({ ...state, left }, '');
      scrollBy({ top: film.getBoundingClientRect().top - left.top, behavior: 'instant' });
      // From the first hand on it is a page like others. Told so before, the browser may still take it to a place of its own
      const touched = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
      const isRead = () => {
        history.scrollRestoration = 'auto';
        touched.forEach((name) => removeEventListener(name, isRead));
      };
      touched.forEach((name) => addEventListener(name, isRead, { passive: true }));
    }
  }
}
