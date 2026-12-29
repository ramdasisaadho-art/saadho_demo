import { Button } from '#components/Button.jsx';
import { cx } from '#lib/cx.js';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { FoldLetter } from './FoldLetter.jsx';
import { FoldPhoto } from './FoldPhoto.jsx';
import { photoOf } from './pictures.js';
import './fold-hero.css';

/** Each slide's photograph, by its key, and how it is cropped. */
const PHOTOS = {
  winter: { name: 'seva-beyond-cities', at: '40% 66%', near: 1.12, narrow: { at: '58% 62%', near: 1.25 } },
  annadanam: { name: 'seva-meal', at: '0% 56%', near: 1.3, narrow: { at: '0% 60%', near: 1.35 } },
  ashram: { name: 'ashram-courtyard', at: '50% 62%', narrow: { at: '46% 66%', near: 1.15 } },
  monthly: { name: 'glimpse-offering', at: '50% 70%', narrow: { at: '50% 68%' } },
};

/**
 * The first screen: the letter lying beside, and a little over, the photographs of what one can give to. On a laptop a slide's words stand under
 * its photograph; on a phone its name lies on the photograph, the letter right under it, and the rest of its words after the letter.
 */
export function FoldHero({ id, words, gift, slides, onOpen, isOpen, refs }) {
  const { hero } = words;
  const { rowRef, itemsRef, gallery } = slides;
  const photos = hero.slides.map((slide) => ({ ...photoOf(PHOTOS[slide.key].name), caption: slide.title }));
  return (
    <section className="fold-hero" aria-label={words.form.heading}>
      <div className="container fold-hero__in">
        <FoldLetter id={id} words={words} gift={gift} slides={slides} onOpen={onOpen} isOpen={isOpen} refs={refs} />
        <ol className="fold-hero__row no-bar" ref={rowRef} tabIndex={0} onKeyDown={gallery.onKeyDown} aria-label={hero.label} data-nav="picture">
          {hero.slides.map((slide, i) => (
            <li key={slide.key} className="fold-hero__slide" ref={(el) => (itemsRef.current[i] = el)}>
              <FoldPhoto {...PHOTOS[slide.key]} className="fold-hero__photo" eager={i === 0} />
              <p className="fold-hero__on t-title" aria-hidden="true">{slide.title}</p>
            </li>
          ))}
        </ol>
        <div className="fold-hero__ways">
          <SwipeButton label={hero.hint} onClick={slides.next} />
          <div className="fold-hero__dots">
            {hero.slides.map((slide, i) => (
              <button key={slide.key} type="button" className="fold-hero__dot" aria-label={slide.title} aria-current={i === gallery.at || undefined} onClick={() => slides.show(i)} />
            ))}
          </div>
        </div>
        <div className="fold-hero__words">
          {hero.slides.map((slide, i) => (
            <SlideWords key={slide.key} slide={slide} isOn={i === gallery.at} />
          ))}
        </div>
        <p className="fold-hero__note t-body-s">{hero.note}</p>
      </div>
      <GalleryStatus photos={photos} told={gallery.told} />
    </section>
  );
}

function SlideWords({ slide, isOn }) {
  const more = slide.buttons.find((button) => button.to);
  return (
    <div className={cx('fold-hero__said', isOn && 'is-on')} inert={!isOn}>
      <h2 className="fold-hero__title t-display">{slide.title}</h2>
      <p className="fold-hero__line t-lede">{slide.lineOr ?? slide.line} {slide.last}</p>
      {slide.facts && <Facts facts={slide.facts} className="fold-hero__facts t-statement-xs" />}
      {more && <Button variant="text" href={more.to} className="fold-hero__more">{more.label}</Button>}
    </div>
  );
}
