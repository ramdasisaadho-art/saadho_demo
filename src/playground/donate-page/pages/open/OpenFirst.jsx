import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Facts } from '../../given/Facts.jsx';
import { OpenButtons } from './OpenButtons.jsx';
import { OpenPhoto, Unscripted } from './OpenPhoto.jsx';
import { SLIDES } from './photos.js';
import './open-first.css';

/** The slides of the first screen, as what opens (layer/OpenLayer.jsx). onGift: OpenButtons */
export const slidesOf = (hero, onGift) =>
  hero.slides.map((slide) => ({
    key: slide.key,
    name: slide.title,
    photo: SLIDES[slide.key],
    gift: slide.buttons.find((button) => button.gift).gift,
    body: (
      <>
        <p className="t-body">{slide.line}</p>
        {slide.facts && (
          <div className="dana-open-facts">
            <Facts facts={slide.facts} className="t-statement-s" />
            <p className="dana-open-facts__last t-body-s">{slide.last}</p>
          </div>
        )}
        <OpenButtons buttons={slide.buttons} onGift={onGift} />
      </>
    ),
  }));

/**
 * The first screen: the page's name, and what one can give to, each a photograph with its name. On a phone the bar at the foot gives at once
 * (DanaBar); where there is none, a button beside the name does.
 * pages: slidesOf();  places: refs by key, to the photographs;  button: words.bar.button;  onGift: OpenButtons
 */
export function OpenFirst({ title, note, label, pages, places, onOpen, button, onGift }) {
  return (
    <section className="dana-open-first" aria-labelledby="dana-open-title">
      <div className="dana-open-first__head">
        <h1 className="t-title" id="dana-open-title">{title}</h1>
        <Button className="dana-open-first__give" iconAfter={<ArrowIcon />} aria-haspopup="dialog" onClick={(e) => onGift(button, e)}>{button.label}</Button>
      </div>
      <div className="dana-open-first__photos" role="group" aria-label={label} data-count={pages.length}>
        {pages.map(({ key, name, photo }, i) => (
          <OpenPhoto key={key} as="h2" className={`dana-open-first__photo dana-open-first__photo--${key}`} photo={i === 0 ? { ...photo, at: photo.leads } : photo} name={name} large={i === 0} eager ref={(el) => (places.current[key] = el)} onOpen={(e) => onOpen(key, e)} />
        ))}
      </div>
      <p className="dana-open-first__note t-body-s">{note}</p>
      {pages.map(({ key, body }) => <Unscripted key={key}>{body}</Unscripted>)}
    </section>
  );
}
