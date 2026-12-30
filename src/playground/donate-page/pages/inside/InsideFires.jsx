import { Photo } from '#components/Photo.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section.css';
import { photo } from './photos.js';
import './inside-fires.css';

// Each fire by its emblem's name (words.fires.five), as it is lived here
const FIRES = {
  isht: photo('flow-awakening', '46% 30%'),
  guru: photo('garden-satsang', '64% 34%'),
  sadhana: photo('flow-kirtan', '60% 30%'),
  sangha: photo('sangha-elder-greeting', '50% 26%'),
  seva: photo('seva-tree', '62% 50%'),
};

/** The five fires: five moments in the dark, and one light that goes from the first to the last, until all of them burn together. words: words.fires */
export function InsideFires({ words }) {
  return (
    <section id="fires" className="program-section program-section--night inside-fires" aria-labelledby={headingId('fires')} data-nav="dark">
      <div className="container">
        <SectionHead id="fires" className="inside-fires__head" title={words.heading} intro={words.text} />
      </div>
      <div className="inside-fires__field">
        <ul className="inside-fires__five">
          {words.five.map(({ name, emblem }) => (
            <li key={name} className="inside-fires__one" data-fire={emblem}>
              <Photo photo={FIRES[emblem]} sizes="(min-width: 861px) 40vw, 60vw" />
            </li>
          ))}
        </ul>
        <div className="inside-fires__light" />
        <ul className="inside-fires__five inside-fires__five--names" aria-hidden="true">
          {words.five.map(({ name, emblem }) => <li key={name} className="inside-fires__name t-heading-l" data-fire={emblem}><span>{name}</span></li>)}
        </ul>
      </div>
    </section>
  );
}
