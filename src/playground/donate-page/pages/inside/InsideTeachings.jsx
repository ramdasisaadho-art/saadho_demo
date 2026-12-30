import { headingId } from '#sections/parts/SectionHead.jsx';
import shelf from './cuts/shelf-open.webp?url';
import pictureIn from './cuts/shelf-picture.webp?url';
import { SHELF } from './cuts/shapes.js';
import { covering, fills, lay, place, through } from './camera.js';
import { photo } from './photos.js';
import { useStage } from './useStage.js';
import './inside-teachings.css';

const BOOKS = photo('books-by-lamplight');
const SATSANG = photo('satsang-hero');
const SIZE = SHELF.size;
const LIVE = [SATSANG.width, SATSANG.height];
// The picture in its frame, and what has to grow over the whole of ours
const FRAMED = [1088, 283, 1447, 543];
const IN_IT = [[1098, 285, 1436, 539]];

function laid(layer, view) {
  const [W, H] = view;
  // The lamp, the framed photographs and the books, as near as the frame allows
  const near = Math.max(W / 1240, H / SIZE[1], W / SIZE[0]);
  const from = covering(SIZE, place([1270, 640], [0.5, 0.46], near), view);
  const past = through(IN_IT, view);
  const out = { from, to: place(past.at, [0.5, 0.5], past.k), soft: 1.2 };
  lay(layer('shelf'), SIZE, out.from, out.to, view, { size: 'from', soft: out.soft });
  const large = Math.max(W / LIVE[0], H / LIVE[1]) * 1.01;
  const end = covering(LIVE, place([1220, 850], [0.5, 0.5], large), view);
  const inner = fills(FRAMED, out, { size: LIVE, round: [0, 0, 0, 0], at: [1220, 850], seen: [1268, 412], k: (near * 359) / LIVE[0], to: end }, view);
  lay(layer('live'), LIVE, inner.from, end, view, { soft: inner.soft });
}

/** "Gurudev's teachings": his framed photograph stands by the lamp over the books; one goes into it, and it is the satsang, alive. words: a group of words.streams */
export function InsideTeachings({ words }) {
  const stage = useStage(laid);
  return (
    <section className="inside-teachings" aria-labelledby={headingId('teachings')}>
      <div className="inside-teachings__stage" ref={stage}>
        <div className="inside-layer" data-layer="live">
          <img src={SATSANG.src} alt={SATSANG.alt} width={LIVE[0]} height={LIVE[1]} loading="lazy" />
        </div>
        <div className="inside-layer inside-teachings__shelf" data-layer="shelf">
          <img src={shelf} alt={BOOKS.alt} width={SIZE[0]} height={SIZE[1]} loading="lazy" />
          <img className="inside-teachings__picture" src={pictureIn} alt="" loading="lazy" />
        </div>
      </div>
      <div className="inside-teachings__says">
        <h3 className="t-title-s" id={headingId('teachings')}>{words.title}</h3>
        {words.items.map(({ title, text }) => (
          <div key={title} className="inside-teachings__one">
            <h4 className="t-heading">{title}</h4>
            <p className="inside-teachings__text t-body">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
