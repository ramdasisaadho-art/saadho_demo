import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { EaseLeavesOnward } from './EaseLeavesOnward.jsx';
import './ease-leaves-first.css';

/**
 * The words of the first screen. They lie at the foot of the leaves, in their shade, where nothing of what the photographs are about is: the page's name, what
 * giving is, one button; under them, on the leaves themselves, the names (EaseLeavesScreen.jsx).
 * offer: the button;  onward: the link past it all (EaseLeavesOnward.jsx);  isGone: one has scrolled on, and nothing here is to be reached
 */
export function EaseLeavesFirst({ hero, offer, onward, isGone }) {
  return (
    <section className="ease-leaves-first" aria-labelledby="ease-leaves-title" data-nav="dark">
      <div className="ease-leaves-first__words" inert={isGone}>
        <div className="ease-leaves-first__name">
          <h1 className="ease-leaves-first__title t-display" id="ease-leaves-title">{hero.title}</h1>
          <p className="ease-leaves-first__second t-statement-m">{hero.second}</p>
        </div>
        <div className="ease-leaves-first__call">
          <Button iconAfter={<ArrowIcon />}>{offer.label}</Button>
          <p className="ease-leaves-first__note t-meta">{hero.note}</p>
        </div>
        <EaseLeavesOnward isSign className="ease-leaves-first__onward" {...onward} />
      </div>
    </section>
  );
}
