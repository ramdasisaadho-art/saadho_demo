import { Photo } from '#components/Photo.jsx';
import { named } from './named.js';
import { GIVER, LEAVES } from './pictures.js';
import './ease-leaves-screen.css';
import './ease-leaves-photos.css';

/**
 * The folding screen: a leaf for each thing one can give to, and behind it the picture it opens on. Each leaf lies over the one before it, so that they need only
 * slide. A leaf is pressed anywhere: it leads to its cause.
 * label: what they are, read aloud;  open: which leaf is open, by its place; as many as there are: all stand side by side
 * isFirst: the first screen, from edge to edge;  isOpen: the screen has opened, and the leaves are gone;  press(key): what a leaf's link is given (useWhere.js)
 */
export function EaseLeavesScreen({ label, slides, open, isFirst, isOpen, press }) {
  const count = slides.length;
  return (
    <div className="ease-leaves-screen" data-together={open === count ? '' : undefined} data-open={isOpen ? '' : undefined}>
      <div className="ease-leaves-screen__behind">
        <Photo className="ease-leaves-screen__giver" photo={GIVER} eager />
      </div>
      <ul className="ease-leaves-screen__leaves" aria-label={label} inert={isOpen}>
        {slides.map(({ key, title }, i) => {
          const [name, what] = named(title);
          return (
            <li key={key} className="ease-leaf" data-leaf={key} data-place={place(i, open, count)} data-side={i < count / 2 ? 'start' : 'end'} style={{ '--i': i }}>
              <div className="ease-leaf__view">
                <Photo className="ease-leaf__photo" photo={LEAVES[key]} eager fetchPriority="high" />
              </div>
              <a className="ease-leaf__link" aria-current={i === open && !isFirst ? 'true' : undefined} {...press(key)}>
                <span className="ease-leaf__name t-heading">
                  {name} {what && <span className="ease-leaf__what t-meta">{what}</span>}
                </span>
                <span className="ease-leaf__spine t-statement-s" aria-hidden="true">{title}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** How a leaf stands: before the open one, open, after it, or side by side with all. */
function place(i, open, count) {
  if (open === count) return 'beside';
  if (i === open) return 'open';
  return i < open ? 'before' : 'after';
}
