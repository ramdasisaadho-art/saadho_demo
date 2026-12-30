import { WarmButtons } from '../warm/WarmButtons.jsx';
import { Facts } from '../../given/Facts.jsx';
import { grows } from './camera.js';
import { SCENES } from './scene/scenes.js';
import './inside-gifts.css';

// The card's photograph, wide by high
const CARD = 0.8;
const share = (part) => `${(part * 100).toFixed(2)}%`;
const polygon = (points) => `polygon(${points.map((p) => p.map(share).join(' ')).join(', ')})`;

/** Where a photograph lies in the card so that [cx, cy, how much of its width] is what one sees; it always covers the card. */
const seen = ({ width, height }, [cx, cy, most]) => {
  const part = Math.min(most, (height * CARD) / width);
  const high = (height * CARD) / (width * part);
  return { width: 1 / part, height: high, left: Math.min(0, Math.max(1 - 1 / part, 0.5 - cx / part)), top: Math.min(0, Math.max(1 - high, 0.5 - cy * high)) };
};

const isIn = (points, x, y) => points.reduce((is, [ax, ay], i) => {
  const [bx, by] = points.at(i - 1);
  return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !is : is;
}, false);
const EDGE = Array.from({ length: 21 }, (_, i) => i / 20).flatMap((t) => [[t, 0], [t, 1], [0, t], [1, t]]);

/** The outline of the thing in its card, its middle, and how often larger it has to be until it is all round the card. */
function opening(thing, at) {
  const shut = thing.shape.map(([x, y]) => [at.left + (x / thing.width) * at.width, at.top + (y / thing.height) * at.height]);
  const middle = [0, 1].map((side) => (Math.min(...shut.map((p) => p[side])) + Math.max(...shut.map((p) => p[side]))) / 2);
  const larger = (k) => shut.map((p) => p.map((v, side) => middle[side] + (v - middle[side]) * k));
  let k = 1;
  while (k < 24 && !EDGE.every(([x, y]) => isIn(larger(k), x, y))) k *= 1.05;
  return { shut, middle, k, open: larger(k) };
}

const boxed = (at) => Object.fromEntries(Object.entries(at).map(([name, value]) => [name, share(value)]));

/**
 * The thing that is given, as it is in the photograph; as one comes to it, it opens in its own outline and grows past the card, and what stays is the photograph of
 * those who are in it, whole. The photograph and the outline grow by the same number round the same point, so they are one (inside-gifts.css).
 */
function GiftPhoto({ thing, people }) {
  const at = seen(thing, thing.card);
  const { shut, open, middle, k } = opening(thing, at);
  return (
    <div className="inside-gifts__photo" style={{ '--shut': polygon(shut), '--open': polygon(open), '--middle': middle.map(share).join(' '), '--near': k.toFixed(3), '--grows': grows(1, k) }}>
      <div className="inside-gifts__thing"><img src={thing.src} alt={thing.alt} loading="lazy" decoding="async" style={boxed(at)} /></div>
      <div className="inside-gifts__in"><img src={people.src} alt={people.alt} loading="lazy" decoding="async" style={boxed(seen(people, people.card))} /></div>
    </div>
  );
}

/** What one can give to: four things, and in each of them somebody. On a phone one looks through them with a finger. words: words.hero */
export function InsideGifts({ words, onGift }) {
  // They have come out already: the giving goes on from there
  const give = (button, e) => onGift(button, e, { isIn: true });
  return (
    <section className="inside-gifts" aria-label={words.label}>
      <p className="inside-gifts__hint t-meta" aria-hidden="true">{words.hint}</p>
      <ul className="inside-gifts__row no-bar">
        {words.slides.map(({ key, title, line, lineOr, last, facts, buttons }) => (
          <li key={key} className="inside-gifts__one">
            <GiftPhoto {...SCENES[key === 'monthly' ? 'general' : key]} />
            <h2 className="inside-gifts__title t-heading-l">{title}</h2>
            <p className="inside-gifts__line t-body">{line}</p>
            {lineOr && <p className="inside-gifts__line t-body">{lineOr}</p>}
            {last && <p className="inside-gifts__last t-body-s">{last}</p>}
            {facts && <Facts facts={facts} whole className="inside-gifts__facts t-meta" />}
            <WarmButtons buttons={buttons} onGift={give} />
          </li>
        ))}
      </ul>
    </section>
  );
}
