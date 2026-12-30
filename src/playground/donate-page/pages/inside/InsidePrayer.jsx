import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { photo } from './photos.js';
import './inside-prayer.css';

const STILL = photo('inner-preparation', '46% 40%');

/** The last word, before one gives. Nothing moves here. words: words.prayer;  buttonRef: to the button (the phone's bar goes while it is seen) */
export function InsidePrayer({ words, onGift, buttonRef }) {
  return (
    <section className="inside-prayer" aria-labelledby={headingId('prayer')}>
      <div className="inside-prayer__photo"><Photo photo={STILL} sizes="(min-width: 861px) 62vw, 100vw" /></div>
      <div className="inside-prayer__words">
        <h2 className="t-title" id={headingId('prayer')}>{words.heading}</h2>
        <p className="inside-prayer__text t-lede">{words.text}</p>
        <div ref={buttonRef} className="inside-prayer__button"><Button onClick={(e) => onGift(words.button, e)} iconAfter={<ArrowIcon />}>{words.button.label}</Button></div>
      </div>
    </section>
  );
}
