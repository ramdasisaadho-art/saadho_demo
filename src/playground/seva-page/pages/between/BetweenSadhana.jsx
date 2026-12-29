import { Photo } from '#components/Photo.jsx';
import { groupsOf } from './divide.js';
import { photoOf } from './photos.js';
import './between-sadhana.css';

const RIVERBANK = photoOf('seva-moment-wa0056', '50% 37%');
const GURUDEV = photoOf('nav-programs', '50% 40%');
/** The photograph of Gurudev stands before this step. */
const BEFORE = 2;

/**
 * Seva is sadhana: a night on the riverbank, the heading in its sky, which melts into slate. The four steps of the text follow, each growing bright
 * as it comes to where one reads.
 * words: `sadhana`
 */
export function BetweenSadhana({ words: { eyebrow, heading, text } }) {
  return (
    <section id="sadhana" className="seva-between-sadhana" data-nav="dark" aria-labelledby="sadhana-title">
      <div className="seva-between-sadhana__scene"><Photo photo={RIVERBANK} /></div>
      <header className="seva-between-sadhana__head">
        <p className="seva-between-sadhana__eyebrow t-label">{eyebrow}</p>
        <h2 className="t-title" id="sadhana-title">{heading}</h2>
      </header>
      <div className="seva-between-sadhana__steps">
        {groupsOf(text, [3, 1, 2, 2]).flatMap((step, i) => [
          i === BEFORE && <div key="photo" className="seva-between-sadhana__gurudev"><Photo photo={GURUDEV} /></div>,
          <p key={step} className="seva-between-sadhana__step t-statement-m"><Quoted>{step}</Quoted></p>,
        ])}
      </div>
    </section>
  );
}

/** What Gurudev says, set apart by its colour. */
const Quoted = ({ children }) =>
  children.split(/("[^"]+")/).map((one) => (one.startsWith('"') ? <span key={one} className="seva-between-sadhana__quote">{one}</span> : one));
