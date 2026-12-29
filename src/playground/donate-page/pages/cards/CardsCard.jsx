import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { CardsFacts } from './CardsFacts.jsx';
import { SLIDES } from './photos.js';
import './cards-card.css';

/**
 * One thing one can give to: its photograph, its name, a line and the button. slide: of words.hero.slides;  isFirst: it is seen with the page;
 * isBeside: one of four, which in a smaller window have their photograph beside their words
 */
export function CardsCard({ slide, isFirst = false, isBeside = false, onGift }) {
  const { key, title, line, buttons } = slide;
  const [give] = buttons;
  return (
    <article className={cx('dana-cards-card', isBeside && 'dana-cards-card--beside')} data-card>
      <div className="dana-cards-card__photo">
        <Photo photo={SLIDES[key]} sizes="(min-width: 1024px) 25vw, 85vw" eager fetchPriority={isFirst ? 'high' : undefined} />
      </div>
      <div className="dana-cards-card__words">
        <h2 className="dana-cards-card__name t-heading-l"><span data-title>{title}</span></h2>
        <p className="dana-cards-card__line t-body">{line}</p>
        {slide.facts && <CardsFacts slide={slide} className="dana-cards-card__facts" />}
        <Button className="dana-cards-card__give" iconAfter={<ArrowIcon />} aria-haspopup="dialog" data-give onClick={onGift && ((e) => onGift(give, e, slide))}>
          {give.label}
        </Button>
      </div>
    </article>
  );
}
