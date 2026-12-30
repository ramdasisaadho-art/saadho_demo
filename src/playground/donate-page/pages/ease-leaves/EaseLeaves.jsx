import { useMemo } from 'react';
import { useMediaQuery } from '#lib/hooks.js';
import { EaseLeavesCauses } from './EaseLeavesCauses.jsx';
import { EaseLeavesFirst } from './EaseLeavesFirst.jsx';
import { EaseLeavesGiver } from './EaseLeavesGiver.jsx';
import { EaseLeavesScreen } from './EaseLeavesScreen.jsx';
import { useWhere } from './useWhere.js';
import './ease-leaves.css';

export const theme = 'dusk';

/** A window with the room for it: the screen stays while one scrolls through what it shows. The CSS asks the same (ease-leaves.css); in any other, and with no script, all stands one under the other. */
const STAGED = '(width >= 1000px) and (height >= 540px), (width < 1000px) and (height >= 600px)';

/** In the address, what follows the causes. */
const NEXT = 'dana';

/**
 * The top of the Donate page: a folding screen, whose leaves are what one can give to. At first the four stand side by side from edge to edge. As one scrolls they
 * draw together beside the words, and one after another each opens to its whole photograph, while the others stay in sight, narrow. At the end all four stand side by
 * side again, and the screen opens from its middle: behind it is a shawl laid round two people, the picture that stays beside all that follows.
 * Where one is in the scroll is which leaf is open; a press on a leaf goes there, and one link leads past all of them (useWhere.js).
 */
export default function EaseLeaves({ words: { hero, dana, bar } }) {
  const isStaged = useMediaQuery(STAGED);
  const { slides } = hero;
  const keys = useMemo(() => slides.map(({ key }) => key), [slides]);
  const { at, stretch, press } = useWhere({ keys, next: NEXT, isStaged });
  const count = slides.length;
  // The one that is open, by its place in the row; `count`: none, they stand side by side
  const open = Math.min(Math.max(at - 1, 0), count);
  const isFirst = at === 0;
  const onward = { ...press(NEXT), children: dana.eyebrow };
  return (
    <div className="ease-leaves" style={{ '--n': count }} data-in={isFirst ? undefined : ''}>
      <div className="ease-leaves__whole">
        <EaseLeavesFirst hero={hero} offer={bar.button} onward={onward} isGone={isStaged && !isFirst} />
        <EaseLeavesScreen label={hero.label} slides={slides} open={open} isFirst={isFirst} isOpen={at > count + 1} press={press} />
        <div className="ease-leaves__flow">
          <EaseLeavesCauses title={hero.title} label={hero.label} slides={slides} at={at - 1} isStaged={isStaged} onward={onward} />
          <EaseLeavesGiver id={NEXT} dana={dana} hint={hero.hint} />
        </div>
        <div className="ease-leaves__way" aria-hidden="true">
          {[...Array(count + 3)].map((_, i) => (
            <i key={i} className="ease-leaves__stretch" style={{ '--i': i - 1 }} {...stretch(i)} />
          ))}
        </div>
      </div>
      <p className="ease-leaves__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
    </div>
  );
}
