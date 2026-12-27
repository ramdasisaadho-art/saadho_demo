import { PAGES } from '../../playground/tools/places.js';
import { Tile } from '../board/Tile.jsx';
import { Top } from '../board/Top.jsx';
import { COLUMNS, isOn } from '../cards.js';
import './gallery.css';

/** The components there are, page by page as the site has them, each with how it stands. */
export function Gallery({ cards, place: { page } }) {
  const components = cards.filter(({ versions }) => versions.length);
  return (
    <>
      <Top is="components" page={page} />
      {Object.entries(PAGES).filter(([key]) => !page || key === page).map(([key, { name }]) => {
        // With all of them in sight, one that is on two pages is seen once, at its home
        const here = components.filter((card) => (page ? isOn(card, page) : card.page === key));
        return here.length > 0 && (
          <section key={key} className="gallery">
            {!page && <h2 className="gallery__page t-highlight">{name}</h2>}
            <div className="gallery__all">{here.map((card) => <Tile key={card.key} card={card} says={COLUMNS[card.column]} />)}</div>
          </section>
        );
      })}
    </>
  );
}
