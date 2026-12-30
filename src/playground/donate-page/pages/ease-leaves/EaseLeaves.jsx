import { useEffect, useMemo, useRef } from 'react';
import { EaseLeavesCauses } from './EaseLeavesCauses.jsx';
import { EaseLeavesFirst } from './EaseLeavesFirst.jsx';
import { EaseLeavesGiver } from './EaseLeavesGiver.jsx';
import { EaseLeavesScreen } from './EaseLeavesScreen.jsx';
import { useWhere } from './useWhere.js';
import './ease-leaves.css';

export const theme = 'dusk';

/** In the address, what follows the causes. */
const NEXT = 'dana';

/**
 * The top of the Donate page: a folding screen, whose leaves are what one can give to. At first the four stand side by side from edge to edge. As one scrolls they
 * draw together beside the words, and one after another each slides over the one before it and is open, while the others stay in sight, narrow. After the last the
 * screen parts: behind it is a shawl laid round two people, the picture that stays beside all that follows.
 * The scroll alone moves all of it (scroll timelines, in the CSS), so that it stands still wherever one stops. What the script knows is only which cause one is at,
 * for what can be reached and for the address, and how a press gets there (useWhere.js).
 */
export default function EaseLeaves({ words: { hero, dana, bar } }) {
  const root = useRef(null);
  const { slides } = hero;
  const names = useMemo(() => [...slides.map(({ key }) => key), NEXT], [slides]);
  const { at, isStaged, press } = useWhere(root, names);
  // A mouse's wheel is softened in Safari as on every page of the site: there the layout brings this, and the playground has none
  useEffect(() => void import('#lib/softWheel.js'), []);
  const isFirst = at === 0;
  const isPast = at > slides.length;
  const onward = { ...press(NEXT), children: dana.eyebrow };
  return (
    <div className="ease-leaves" style={{ '--n': slides.length }} ref={root}>
      <div className="ease-leaves__whole">
        <div className="ease-leaves__dark" data-nav="dark" />
        <EaseLeavesFirst hero={hero} offer={bar.button} onward={onward} isGone={isStaged && !isFirst} />
        <EaseLeavesScreen label={hero.label} slides={slides} open={isStaged ? at - 1 : -1} isGone={isStaged && isPast} press={press} />
        <div className="ease-leaves__flow">
          <EaseLeavesCauses title={hero.title} label={hero.label} slides={slides} open={at - 1} isStaged={isStaged} onward={onward} />
          <EaseLeavesGiver id={isStaged ? undefined : NEXT} dana={dana} hint={hero.hint} />
        </div>
        {names.map((name, i) => (
          <i key={name} id={isStaged ? name : undefined} className="ease-leaves__stop" style={{ '--i': i }} />
        ))}
      </div>
      <p className="ease-leaves__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
    </div>
  );
}
