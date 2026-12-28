import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cutBy } from '#lib/coverSizes.js';
import { cx } from '#lib/cx.js';
import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { GalleryStatus } from './GalleryStatus.jsx';
import { useCentre } from './useCentre.js';
import './gallery-cards.css';

/** So many cards, at most, come one after another: no more are in sight, and one swiped to is there. */
const IN_SIGHT = 3;

/** How wide a card's photograph is drawn: --card-w, which it fills at 5 to 6 (gallery-cards.css). On a phone, less than its fine pixels could show. */
const sizesOf = (photo) => {
  const cut = cutBy(photo, 5 / 6);
  return `(min-aspect-ratio: 1 / 1) and (min-width: 40rem) calc(${cut} * min(30vw, 28rem)), (min-resolution: 2.5dppx) calc(${cut} * 50vw), calc(${cut} * 62vw)`;
};

/**
 * The gallery as a row of cards, as an app's events carousel is: each a photograph in a thin
 * outline, the one at the centre full size and the rest smaller, the same gap between every two,
 * the row cut by the screen's edges on both sides so there is plainly more to see. No words stand on a card: the photo's caption is read with it
 * by screen readers, and told as the reader moves (GalleryStatus). Under the row, a dot for each
 * card, the current one a longer stroke, between the brush arrows back and on; a dot brings its
 * card to the centre.
 *
 * The reader moves along it with a finger or a trackpad, one card a swipe, with the arrow keys
 * (and Home, End) once it has focus, by tapping a neighbour or a dot (useCentre): the row is the
 * browser's own scroll, never taken over, and a mouse's wheel still scrolls the page. A card
 * grows as it nears the centre by the row's own scroll, in CSS (a view timeline), so no script
 * runs while it moves; where the browser has none, the card at the centre is full size and the
 * rest smaller. Reduced motion: nothing grows, and the row jumps rather than glides.
 *
 * As one scrolls down to it the row rises a little, and its cards come up by their light from the left (arrives).
 *
 * With a `backdrop` the section stands on the dawn's paper and the painting lies along its foot
 * (Section's `foot`); without, on the night, or on another surface alone when `surface` says
 * so (the page's paper, the cream the painted footer's valley is painted on).
 * The bottom bar turns dark over the photographs (data-nav="picture", lib/marksUnder.js).
 * Sizes (gallery-cards.css): on an upright screen a card is about three fifths of the screen's
 * width, a sliver of each neighbour at the edges; on a wide one about a quarter, one neighbour
 * whole each side. Photos are set in one upright frame (5:6), cropped by their own `position`.
 */
export function GalleryCards({ id, eyebrow, title, intro, photos, backdrop, surface = backdrop ? 'dawn' : 'night', pager }) {
  const row = useRef(null);
  const items = useRef([]);
  // Opens on the second photo, the first beside it on the left and the third on the right, so
  // the row reads at once as a row with more to see on both sides
  const { at, told, goTo, step, atStart, atEnd, onKeyDown } = useCentre(row, items, photos.length, photos.length > 2 ? 1 : 0);
  const alone = photos.length < 2;

  return (
    <Section id={id} surface={surface} column={false} foot={backdrop} className={cx('gallery-cards', backdrop && 'gallery-cards--painted')}>
      <SectionHead align="center" id={id} eyebrow={eyebrow} title={title} intro={intro} />
      <div ref={arrives} className="gallery-cards__gallery">
        <ol
          ref={row}
          className="gallery-cards__row no-bar"
          data-rises
          data-nav="picture"
          tabIndex={alone ? undefined : 0}
          onKeyDown={alone ? undefined : onKeyDown}
          aria-labelledby={headingId(id)}
        >
          {photos.map((photo, i) => (
            // A neighbour, tapped, comes to the centre: an extra for the hand (the row, its dots
            // and its keys are the ways for everyone), so it is not a control of its own
            <li
              key={i}
              ref={(el) => (items.current[i] = el)}
              className={cx('gallery-cards__item', i === at && 'is-centre')}
              style={{ '--away': i - at }}
              data-lights={Math.min(i, IN_SIGHT)}
              onClick={i === at ? undefined : () => goTo(i)}
            >
              <figure className="gallery-cards__card" style={{ '--tint': photo.tint }}>
                <Photo className="gallery-cards__photo" photo={photo} sizes={sizesOf(photo)} />
                {/* Read with its photo; the cards carry no words on them */}
                {photo.caption && <figcaption className="visually-hidden">{photo.caption}</figcaption>}
              </figure>
            </li>
          ))}
        </ol>
        {!alone && (
          <CarouselControls
            {...pager}
            labels={photos.map((photo, i) => `Photo ${i + 1} of ${photos.length}`)}
            isOn={(i) => i === at}
            onStep={step}
            onGo={goTo}
            atStart={atStart}
            atEnd={atEnd}
          />
        )}
      </div>
      <GalleryStatus photos={photos} told={told} />
    </Section>
  );
}

export default island(GalleryCards);
