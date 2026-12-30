import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { photo } from './photos.js';
import './inside-nitya.css';

const POURING = photo('pouring');

/** Nitya Dāna: at first there is only the stream that falls; it grows wide, and one sees whose hands it falls from. words: words.nitya */
export function InsideNitya({ words, onGift }) {
  return (
    <section id="nitya" className="inside-nitya" aria-labelledby={headingId('nitya')}>
      <div className="inside-nitya__stream">
        <Photo photo={POURING} sizes="(min-width: 1000px) 58vw, 100vw" className="inside-nitya__photo" />
        <span className="inside-nitya__side inside-nitya__side--left" />
        <span className="inside-nitya__side inside-nitya__side--right" />
      </div>
      <div className="inside-nitya__words">
        <p className="inside-nitya__eyebrow t-label">{words.eyebrow}</p>
        <h2 className="t-title" id={headingId('nitya')}>{words.heading}</h2>
        <Quote className="inside-nitya__quote" quote={words.quote.text} name={words.quote.name} size="m" marks />
        <p className="inside-nitya__text t-body">{words.text}</p>
        <Button className="inside-nitya__button" onClick={(e) => onGift(words.button, e)} iconAfter={<ArrowIcon />}>{words.button.label}</Button>
      </div>
    </section>
  );
}
