import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { WallCauses } from './WallCauses.jsx';
import './wall-first.css';

/** The first screen's words: what this page is, large on the wall, the button and its note, as one; and under them, quietly, what one can give to. */
export function WallFirst({ hero, button, onGift }) {
  return (
    <section className="page-part wall-first" data-nav="dark" aria-labelledby="wall-name">
      <h1 id="wall-name">
        <span className="wall-first__title t-display">{hero.title}</span>{' '}
        <span className="wall-first__second t-heading">{hero.second}</span>
      </h1>
      <p className="wall-first__way">
        <Button iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>
      </p>
      <p className="wall-first__note t-body-s">{hero.note}</p>
      {/* Another list (with the campaign, or without it) begins anew */}
      <WallCauses key={hero.slides.length} hero={hero} onGift={onGift} />
    </section>
  );
}
