import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { PRAYER } from './photos.js';
import './both-prayer.css';

/** The page's last words: folded hands, dissolving into the paper, and the button. */
export function BothPrayer({ words, onGift, buttonRef }) {
  return (
    <section id="prayer" className="both-prayer" aria-labelledby={headingId('prayer')}>
      <div className="both-prayer__scene"><Photo photo={PRAYER} sizes="(min-width: 861px) 100vw, 140vw" /></div>
      <div className="container both-prayer__words">
        <h2 className="both-prayer__title t-title" id={headingId('prayer')}>{words.heading}</h2>
        <p className="both-prayer__text t-body">{words.text}</p>
        <div ref={buttonRef}><Button onClick={(e) => onGift(words.button, e)} iconAfter={<ArrowIcon />}>{words.button.label}</Button></div>
      </div>
    </section>
  );
}
