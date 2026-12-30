import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { photoOf } from '../across/photos.js';
import './giver.css';

const PHOTOS = [
  { photo: 'sadhana-still', at: '44% 40%' },
  { photo: 'glimpse-offering', at: '60% 50%' },
  { photo: 'seva-beyond-cities', at: '57% 60%' },
  { photo: 'sangha-open-arms', at: '66% 40%' },
];

/** What giving does in the one who gives: four photographs side by side, each with its words under it. On a phone a row that one swipes. */
export function Giver({ dana }) {
  return (
    <section aria-labelledby={headingId('giver')}>
      <div className="container">
        <SectionHead
          id="giver"
          align="center"
          eyebrow={<>{dana.eyebrow} <span className="whisper-giver__sanskrit whisper-giver__hindi" lang="hi">{dana.sanskrit}</span></>}
          title={dana.heading}
          intro={dana.intro}
        />
      </div>
      <ul className="whisper-giver no-bar" tabIndex={0} aria-labelledby={headingId('giver')}>
        {dana.items.map(({ title, hindi, text }, i) => (
          <li key={title} ref={arrives}>
            <div className="whisper-giver__photo"><Photo photo={{ ...photoOf(PHOTOS[i].photo), position: PHOTOS[i].at }} sizes="(min-width: 900px) 23vw, 74vw" /></div>
            <h3 className="t-heading">{title} <span className="whisper-giver__hindi" lang="hi">{hindi}</span></h3>
            <p className="t-body-s">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
