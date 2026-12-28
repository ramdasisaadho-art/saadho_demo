import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';
import { byPlace } from '#sections/parts/list/find/inPlaces.js';
import { PlaceDoors } from '#sections/parts/list/find/PlaceDoors.jsx';
import { PLACES_WIDE } from '#sections/parts/list/find/placesWide.js';
import { SubjectMenu } from './SubjectMenu.jsx';
import './menu-on-paper.css';
import './menu-brush.css';
import './menu-columns.css';
import './menu-first.css';
import './menu-alone.css';
import { INDEX, words } from './subjects.js';

/**
 * The menu as its two homes show it: on the paper out of the pill, which grows for it (bar/PebbleSubjects.jsx), and on the
 * night of the talks' head (find/SearchMenu.jsx).
 * While none is open the paper is as wide as the site's own list asks for then; the others have one width.
 * way: 'index', the site's own, or one of the four that were tried beside it;  place, chosen: the state;  go(state): a press;  on: its ground
 */
export function MenuOnPaper({ way, place = null, chosen = null, on, go }) {
  const own = useRef(null);
  const paper = useRef(null);
  const subject = (one) => ({ ...one, on: one.key === chosen, link: { href: `#${one.key}`, onClick: (e) => (e.preventDefault(), one.key === 'grief' && go('Grief chosen')) } });
  const places = byPlace(INDEX.map((topic) => ({ ...subject(topic), tags: topic.tags.map(subject) })), words.places);
  const show = (name) => go(name === place ? 'at rest' : name);

  useGrows(own, paper);

  return (
    <div className={`on-paper on-paper--${on === 'night' ? 'night' : 'sheet'}`} style={{ '--open': `${PLACES_WIDE.open}px`, '--closed': `${PLACES_WIDE.closed}px` }} data-small={(way === 'index' && !place) || undefined} ref={own}>
      {on !== 'night' && <div className="on-paper__sheet" ref={paper} />}
      {way === 'index' ? (
        <PlaceDoors places={places} open={place} show={show} label={words.search.subjects} all={words.subjects.all} />
      ) : (
        <SubjectMenu way={way} places={places} open={place} show={show} label={words.search.subjects} steps={way === 'first'} all={words.subjects.all} />
      )}
    </div>
  );
}

/** The paper grows and folds with what is on it, from where it is; the pill's own does it its own way (bar/usePebbleShape.js). */
function useGrows(own, paper) {
  useLayoutEffect(() => {
    const [whole, sheet] = [own.current, paper.current];
    if (!sheet) return;
    // As high as it is once it has found its form
    let was = 0;
    let grows = null;
    const seen = new ResizeObserver(() => {
      const from = grows?.playState === 'running' || grows?.playState === 'paused' ? sheet.offsetHeight : was;
      was = whole.offsetHeight;
      grows?.cancel();
      if (!from || from === was || prefersReducedMotion()) return;
      const { ms, css } = paceOf(whole, '--opens');
      grows = sheet.animate({ height: [`${from}px`, `${was}px`] }, { duration: ms, easing: css });
    });
    seen.observe(whole);
    return () => seen.disconnect();
  }, [own, paper]);
}
