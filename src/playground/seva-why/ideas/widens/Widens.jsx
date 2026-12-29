import { Photo } from '#components/Photo.jsx';
import { photoOf } from '../../given/section.js';
import { edgeOf } from './bank.js';
import garden from './garden.jpg';
import './widens.css';

// One, three, everyone: each photograph framed for the room it has in the river, on a laptop and on a phone
const PHOTOS = {
  hands: photoOf('seva-serving', { position: '6% 0%', positionNarrow: '28% 0%' }),
  // With more of the garden over their heads, for the cloth to run into: garden.mjs
  three: { ...photoOf('seva-embrace', { position: '50% 40%', positionNarrow: '36% 0%' }), src: garden.src, width: garden.width, height: garden.height },
  everyone: photoOf('seva-circle', { position: '50% 8%', positionNarrow: '88% 0%' }),
};

// The bank of each reach, from the width above to its own, open where faces are: one long sweep in from the edge, down along the friends, and out to the other edge.
// The px are those of a phone of 390 and a laptop of 1440, for the edge to be as fine as it should
const NARROW = {
  hands: edgeOf([[1, 0], [.55, .12], [.02, .2], [0, 1]], { across: 250, long: 350, fine: 1, seed: 3 }),
  three: edgeOf([[1, 0], [.92, .25], [.1, .4], [0, 1]], { across: 70, long: 440, fine: 1, seed: 11 }),
  everyone: edgeOf([[1, 0], [.93, .3], [.45, .5], [0, .85]], { across: 117, long: 400, fine: 1, seed: 19 }),
};
const WIDE = {
  hands: edgeOf([[1, 0], [.5, .1], [.04, .24], [0, 1]], { across: 547, long: 490, fine: 1.4, seed: 5 }),
  three: edgeOf([[1, 0], [.9, .16], [.06, .27], [0, 1]], { across: 490, long: 634, fine: 1.4, seed: 13 }),
  everyone: edgeOf([[1, 0], [.94, .2], [.4, .4], [0, .85]], { across: 518, long: 403, fine: 1.4, seed: 23 }),
};
// Under the last: straight down, and soon out of the window
const REST = edgeOf([[0, 0], [0, .3], [0, .7], [0, 1]], { across: 100, long: 500, fine: 1.2, seed: 29 });
const REACHES = ['hands', 'three', 'everyone'];

/**
 * “Why seva” as one river: a thin stream comes in at the right edge, one hand that serves; it grows to three friends, and at last to everyone, from edge to edge.
 * The three photographs are one body of water, each running into the next, and stand still. What moves is the land on the left: paper, whose bank draws back as one scrolls.
 */
export default function Widens({ two, last }) {
  return (
    <div className="why-widens">
      <p className="why-widens__two t-statement-l">{two}</p>
      <div className="why-widens__river">
        {REACHES.map((reach) => <Water key={reach} reach={reach} photo={PHOTOS[reach]} />)}
        <Bank reaches={REACHES} />
        {/* (an SVG's own filter: Safari draws no CSS one on a path) */}
        <svg className="why-widens__soft" aria-hidden="true"><filter id="why-widens-soft" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="5" /></filter></svg>
        <p className="why-widens__last t-display">{last}</p>
      </div>
    </div>
  );
}

function Water({ reach, photo }) {
  return <Photo className={`why-widens__photo why-widens__photo--${reach}`} photo={photo} style={{ '--pos': photo.position, '--pos-narrow': photo.positionNarrow, objectPosition: 'var(--frame)' }} />;
}

/** One reach of the bank and, going along with its foot, those below it: so it is one unbroken line, however far each has opened. */
function Bank({ reaches: [reach, ...below] }) {
  return (
    <div className={`why-widens__bank why-widens__bank--${reach}`} aria-hidden="true">
      <div className="why-widens__land" />
      <Bend edge={NARROW[reach]} on="narrow" />
      <Bend edge={WIDE[reach]} on="wide" />
      <div className="why-widens__below">{below.length > 0 ? <Bank reaches={below} /> : <><div className="why-widens__rest" /><Bend edge={REST} on="rest" /></>}</div>
    </div>
  );
}

function Bend({ edge: { paper, wet }, on }) {
  return (
    <svg className={`why-widens__bend why-widens__bend--${on}`} viewBox="0 0 1000 1000" preserveAspectRatio="none">
      <path className="why-widens__wet" d={wet} filter="url(#why-widens-soft)" />
      <path d={paper} />
    </svg>
  );
}
