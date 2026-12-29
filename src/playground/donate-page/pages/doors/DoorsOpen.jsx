import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { cx } from '#lib/cx.js';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { DoorRow } from './DoorRow.jsx';
import { GiftButton } from './GiftButton.jsx';
import { SLIDE_PHOTOS } from './photos.js';
import { useDoorRow } from './useDoorRow.js';
import './doors-open.css';

// The document's two texts for the ashram: this one says what the offering does
const lineOf = (slide) => slide.lineOr ?? slide.line;

/**
 * The page's opening: a door for each thing one can give to, one of them open, and under them what the open one says and its button.
 * The words of all of them stand in one place, so the page keeps its height from door to door.
 * heading, sanskrit: the page's name, and the line in Sanskrit beside it
 * onGift(button, element, isTouch, door): door is the open one, which the giving comes out of
 * firstButton: a ref to the page's first button
 */
export function DoorsOpen({ label, hint, note, slides, heading, sanskrit, onGift, firstButton }) {
  const row = useDoorRow(slides.length);
  const { at, go } = row;
  const doors = slides.map((slide) => ({ key: slide.key, title: slide.title, photo: SLIDE_PHOTOS[slide.key], named: true }));
  const give = (...pressed) => onGift(...pressed, row.parts.stage.current.querySelector(`[data-door="${slides[at].key}"]`));
  return (
    <section className="doors-open" aria-labelledby="doors-open-title">
      <div className="container">
        <header className="doors-open__head">
          <h1 className="t-title" id="doors-open-title">{heading}</h1>
          <p className="doors-open__sanskrit" lang="sa">{sanskrit}</p>
        </header>

        <DoorRow className="doors-open__doors" doors={doors} row={row} label={label} as="h2" sizes="(width < 960px) 90vw, 620px" eager />
        <GalleryStatus photos={slides.map(({ title }) => ({ caption: title }))} told={row.told} />

        <div className="doors-open__under">
          <div className="doors-open__said">
            {slides.map((slide, i) => {
              const [button, ...more] = slide.buttons;
              return (
                <div key={slide.key} className={cx('doors-open__one', i === at && 'is-on')} inert={i !== at}>
                  <div className="doors-open__words">
                    <p className="t-body">{lineOf(slide)}{slide.last && <> <span className="doors-open__last">{slide.last}</span></>}</p>
                    {slide.facts && <Facts facts={slide.facts} className="doors-open__facts t-body-s" />}
                  </div>
                  <div className="doors-open__give"><GiftButton button={button} onGift={give} ref={i === 0 ? firstButton : undefined} /></div>
                  {more.length > 0 && <div className="doors-open__more">{more.map((one) => <GiftButton key={one.label} button={one} />)}</div>}
                </div>
              );
            })}
          </div>
          <div className="doors-open__along">
            <SwipeButton label={hint} onClick={() => go((at + 1) % slides.length)} />
            <div className="doors-open__dots">
              {slides.map(({ key, title }, i) => (
                <button key={key} type="button" className="doors-open__dot" aria-label={title} aria-current={i === at || undefined} onClick={() => go(i)} />
              ))}
            </div>
          </div>
          <p className="doors-open__note t-body-s">{note}</p>
        </div>
      </div>
    </section>
  );
}
