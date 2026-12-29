import { Emblem } from '#components/icons/Emblem.jsx';
import { GalleryCards } from '#sections/Gallery/GalleryCards.jsx';
import { photoOf } from './pictures.js';
import './fold-fires.css';

const MOMENTS = ['flow-celebration', 'seva-cloth', 'flow-awakening', 'glimpse-seekers', 'flow-kirtan', 'seva-field', 'seva-tree'];

/** The five fires, by their emblems, and moments of the Sangha in the site's own gallery. words: `fires` */
export function FoldFires({ words: { heading, text, five } }) {
  const emblems = (
    <span className="fold-fires__five" aria-hidden="true">
      {five.map(({ name, emblem }, i) => <Emblem key={name} name={emblem} className={`fold-fires__emblem fold-fires__emblem--${i}`} />)}
    </span>
  );
  return <GalleryCards id="fold-fires" eyebrow={emblems} title={heading} intro={text} photos={MOMENTS.map(photoOf)} surface="paper" />;
}
