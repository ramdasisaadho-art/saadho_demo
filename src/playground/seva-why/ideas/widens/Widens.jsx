import { Photo } from '#components/Photo.jsx';
import { photoOf } from '../../given/section.js';
import './widens.css';

// One, three, everyone: each photograph framed for the room it has in the river, on a laptop and on a phone
const PHOTOS = {
  hands: photoOf('seva-serving', { position: '30% 0%', positionNarrow: '37% 0%' }),
  three: photoOf('seva-embrace', { position: '50% 22%', positionNarrow: '45% 0%' }),
  everyone: photoOf('seva-circle', { position: '50% 8%', positionNarrow: '88% 0%' }),
};

// The bank of each reach, as wide as the river grows in it: from the width above (1) to its own (0), with a bay beyond it. Upright at both ends, so that they join
// (each goes a hair further down: no seam), and open early, where faces are
const REACHES = [
  ['hands', 'M1 0C.82 .1-.1 .1-.1 .55C-.1 .8 0 .82 0 1V1.006H-.16V0Z'],
  ['three', 'M1 0C1 .2-.1 .12-.1 .48C-.1 .78 0 .78 0 1V1.006H-.16V0Z'],
  ['everyone', 'M1 0C1 .3 .5 .45 0 .85V1H-.16V0Z'],
];

/**
 * “Why seva” as one river: a thin stream comes in at the right edge, one hand that serves; it grows to three friends, and at last to everyone, from edge to edge.
 * The three photographs are one body of water, each running into the next, and stand still. What moves is the land on the left: paper, whose bank draws back as one scrolls.
 */
export default function Widens({ two, last }) {
  return (
    <div className="why-widens">
      <p className="why-widens__two t-statement-l">{two}</p>
      <div className="why-widens__river">
        {REACHES.map(([reach]) => <Water key={reach} reach={reach} photo={PHOTOS[reach]} />)}
        <Bank reaches={REACHES} />
        <p className="why-widens__last t-display">{last}</p>
      </div>
    </div>
  );
}

function Water({ reach, photo }) {
  return <Photo className={`why-widens__photo why-widens__photo--${reach}`} photo={photo} style={{ '--pos': photo.position, '--pos-narrow': photo.positionNarrow, objectPosition: 'var(--frame)' }} />;
}

/** One reach of the bank and, going along with its foot, those below it: so it is one unbroken line, however far each has opened. */
function Bank({ reaches: [[reach, bend], ...below] }) {
  return (
    <div className={`why-widens__bank why-widens__bank--${reach}`} aria-hidden="true">
      <div className="why-widens__land" />
      <svg className="why-widens__bend" viewBox="0 0 1 1" preserveAspectRatio="none"><path d={bend} /></svg>
      <div className="why-widens__below">{below.length > 0 ? <Bank reaches={below} /> : <div className="why-widens__rest" />}</div>
    </div>
  );
}
