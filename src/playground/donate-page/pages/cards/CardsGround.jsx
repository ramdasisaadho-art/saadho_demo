import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { CardsCard } from './CardsCard.jsx';
import './cards-ground.css';

/**
 * What lies on the form's paper. The card it grew out of, just where it is on the page: its photograph goes by light as the paper grows, and comes again as the
 * paper is folding back, so that it is the card itself that has become the form. And at the thanks, the photograph of what one gave to.
 * card: the slide, or none;  isBeside: as CardsCard has it;  ref: to the card here;  isCard: the sheet is the card (just before it opens, and as it
 * closes);  hasName, hasButton: they come here, for the sheet has none of its own that goes back to them;  thanks: the photograph
 */
export function CardsGround({ card, ref, isBeside, isCard, hasName, hasButton, thanks }) {
  return (
    <div className="dana-cards-ground" aria-hidden="true" inert>
      <div className={cx('dana-cards-ground__thanks', thanks && !isCard && 'is-here')}>{thanks && <Photo photo={{ ...thanks, alt: '' }} sizes="(min-width: 861px) 50vw, 100vw" eager />}</div>
      <div ref={ref} className={cx('dana-cards-ground__card', isCard && 'is-here', hasName && 'has-name', hasButton && 'has-button')}>{card && <CardsCard slide={card} isBeside={isBeside} />}</div>
    </div>
  );
}
