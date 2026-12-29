import { cx } from '#lib/cx.js';
import { CardsCard } from './CardsCard.jsx';
import { CardsFacts } from './CardsFacts.jsx';
import { CardsSteps } from './CardsSteps.jsx';
import { useRow } from './useRow.js';
import './cards-hero.css';

/**
 * The first screen: a card for each thing one can give to. On a phone they are swiped, the next one peeping in; on a laptop all stand side by side.
 * words: words.hero;  title: the page's name;  onGift(button, event, slide);  rowRef: to the row, out of whose sight the phone's bar comes
 */
export function CardsHero({ words, title, onGift, rowRef }) {
  const { slides, label, hint, note } = words;
  const row = useRow(slides.length);
  const told = slides.findIndex(({ facts }) => facts);
  return (
    <section className="dana-cards-hero" aria-labelledby="dana-cards-title">
      <div className="container dana-cards-hero__head">
        <h1 className="dana-cards-hero__title t-title" id="dana-cards-title">{title}</h1>
        <p className="dana-cards-hero__note dana-cards-hero__note--beside t-meta">{note}</p>
      </div>
      <div ref={rowRef}>
        <ul className="dana-cards-hero__row no-bar" aria-label={label} ref={row.view} onScroll={row.onScroll} onPointerDown={row.onTouch} onKeyDown={row.onKeyDown} data-count={slides.length} style={{ '--n': slides.length }}>
          {slides.map((slide, i) => (
            <li key={slide.key} className="dana-cards-hero__place" data-stop>
              <CardsCard slide={slide} isBeside={slides.length === 4} isFirst={i === 0} onGift={onGift} />
            </li>
          ))}
        </ul>
      </div>
      <div className="container dana-cards-hero__under">
        <CardsSteps row={row} count={slides.length} label={hint} />
        <p className="dana-cards-hero__note t-meta">{note}</p>
        {/* It is the campaign's: with another card in front it goes by light, and its room is the section's */}
        {told >= 0 && (
          <div className={cx('dana-cards-hero__facts', row.at === told && 'is-here')} inert={row.at !== told}>
            <CardsFacts slide={slides[told]} />
          </div>
        )}
      </div>
    </section>
  );
}
