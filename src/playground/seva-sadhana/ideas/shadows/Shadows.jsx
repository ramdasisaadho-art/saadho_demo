import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { photoOf } from '../../given/section.js';
import { patternsOf } from '#studies/scenesheet/patternsOf.js';
import nightWalk from './pictures/night-walk.jpg?url';
import feet from './pictures/feet.webp?url';
import left from './pictures/shadow-left.webp?url';
import middle from './pictures/shadow-middle.webp?url';
import right from './pictures/shadow-right.webp?url';
import './shadows.css';

/* The photograph with its own shadows lifted off the stones: those of the three in front are laid on again, each by itself, so that they can reach out
   of the picture and draw back to the feet. feet.webp keeps the walkers' legs whole where the ground runs out into the paper. */
const PHOTO = { ...photoOf('sadhana-night-walk'), src: nightWalk };

/* Each one's shadow, in the photograph's own px (1500 × 2000). x, y: between the two feet, where it is held; w, h: its picture; up, in: where that point is in it;
   turns: how the line from foot to foot lies */
const SHADOWS = [
  { name: 'left', url: left, x: 368.5, y: 1680, w: 495, h: 1244, up: 217, in: 238.5, turns: -0.6 },
  { name: 'middle', url: middle, x: 753.5, y: 1740, w: 615, h: 1126, up: 120, in: 273.5, turns: -0.3 },
  { name: 'right', url: right, x: 1213.5, y: 1691, w: 520, h: 1159, up: 187, in: 253.5, turns: 0.6 },
];

/**
 * Five people walk out of the night on to the page. The shadows of the three in front reach over the paper, down to the words that name the old patterns; as one reads
 * on they draw back to the feet and grow pale, and the paper is clear. All of it is bound to the scroll, in CSS (shadows.css).
 */
export default function Shadows({ id, eyebrow, title, steps }) {
  const { lead, patterns } = patternsOf(steps[1]);
  return (
    <section className="shadows" id={id} aria-labelledby={headingId(id)}>
      <div className="shadows__night" data-nav="dark">
        <div className="container">
          <p className="shadows__eyebrow t-label">{eyebrow}</p>
          <h2 className="shadows__title t-title" id={headingId(id)}>{title}</h2>
          <p className="shadows__first t-statement-m">{steps[0]}</p>
        </div>
      </div>
      <div className="shadows__walk">
        {/* As far as this the header is still on the night */}
        <span className="shadows__dark" data-nav="dark" />
        <div className="shadows__people" style={{ '--feet': `url(${feet})` }}>
          <Photo className="shadows__photo" photo={PHOTO} />
        </div>
        <div className="shadows__fall" aria-hidden="true">
          {SHADOWS.map((one) => (
            <span
              key={one.name}
              className={`shadows__one shadows__one--${one.name}`}
              style={{ '--x': one.x, '--y': one.y, '--w': one.w, '--h': one.h, '--up': one.up, '--in': one.in, '--turns': one.turns, '--shape': `url(${one.url})` }}
            />
          ))}
        </div>
      </div>
      <div className="shadows__words container">
        <p className="shadows__patterns">
          <span className="t-statement-m">{lead}</span>{' '}
          {patterns.map((pattern, i) => (
            <span key={pattern} className="shadows__pattern t-title-s">{pattern}{i < patterns.length - 1 && ' '}</span>
          ))}
        </p>
        <div className="shadows__after">
          {steps.slice(2).map((step) => <p key={step} className="t-body">{step}</p>)}
        </div>
      </div>
    </section>
  );
}
