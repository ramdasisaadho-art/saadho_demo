/**
 * The page is about to be left for a talk's own, and this picture is that talk's: the browser carries it over, and there it becomes the
 * film. A talk's page is ready for that (../wayOver.js, way-over.css). Any other page changes as pages do, and says only now, for
 * this one time, that it is left so.
 */
export function letBecomeFilm(picture) {
  const says = document.createElement('style');
  says.textContent = '@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }';
  document.head.append(says);
  picture.style.viewTransitionName = 'film';
  // It leaves its place empty: what it lay on would stay behind there as a dark patch
  const place = picture.closest('.film');
  place?.style.setProperty('visibility', 'hidden');
  picture.style.visibility = 'visible';
  // The page may be come back to as it was left
  const come = (e) => {
    if (!e.persisted) return;
    says.remove();
    picture.style.viewTransitionName = '';
    picture.style.visibility = '';
    place?.style.removeProperty('visibility');
    window.removeEventListener('pageshow', come);
  };
  window.addEventListener('pageshow', come);
}
