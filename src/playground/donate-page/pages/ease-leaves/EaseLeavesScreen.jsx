import { Photo } from '#components/Photo.jsx';
import { named } from './named.js';
import { GIVER, LEAVES } from './pictures.js';
import './ease-leaves-screen.css';
import './ease-leaves-photos.css';

/**
 * The folding screen: a leaf for each thing one can give to, and behind it the picture it opens on. Each leaf lies over the one before it, so that they need only
 * slide. A leaf is pressed anywhere: it leads to its cause.
 * label: what they are, read aloud;  open: which leaf is open, by its place (-1: none);  isGone: the screen has parted, and the leaves are out of reach
 * press(key): what a leaf's link is given (useWhere.js)
 */
export function EaseLeavesScreen({ label, slides, open, isGone, press }) {
  return (
    <div className="ease-leaves-screen">
      <div className="ease-leaves-screen__behind">
        <Photo className="ease-leaves-screen__giver" photo={GIVER} eager />
      </div>
      <ul className="ease-leaves-screen__leaves" aria-label={label} inert={isGone}>
        {slides.map(({ key, title }, i) => {
          const [name, what] = named(title);
          return (
            <li key={key} className="ease-leaf" data-leaf={key} style={{ '--i': i }}>
              <div className="ease-leaf__sheet">
                <Photo className="ease-leaf__photo" photo={LEAVES[key]} eager fetchPriority="high" />
                <a className="ease-leaf__link" aria-current={i === open ? 'true' : undefined} {...press(key)}>
                  <span className="ease-leaf__first">
                    <span className="ease-leaf__name t-heading">
                      {name} {what && <span className="ease-leaf__what t-meta">{what}</span>}
                    </span>
                  </span>
                  <span className="ease-leaf__back" aria-hidden="true">
                    <span className="ease-leaf__spine t-statement-s">{title}</span>
                  </span>
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
