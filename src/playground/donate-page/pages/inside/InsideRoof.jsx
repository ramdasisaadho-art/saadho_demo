import { headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section.css';
import fire from './cuts/fire-wide.webp?url';
import frontLeft from './cuts/roof-front-left.webp?url';
import frontRight from './cuts/roof-front-right.webp?url';
import left from './cuts/roof-left.webp?url';
import hall from './cuts/roof-open.webp?url';
import right from './cuts/roof-right.webp?url';
import top from './cuts/roof-top.webp?url';
import { ROOF } from './cuts/shapes.js';
import { covering, fills, goesRound, lay, place, through } from './camera.js';
import { photo } from './photos.js';
import { foldsOut } from './roofFolds.js';
import { useStage } from './useStage.js';
import './inside-roof.css';

const HALL = photo('ashram-hall');
const FIRE = photo('seva-circle');
// Without what is left of those round it, the altar; and round them the hall goes on, out into the dark (cuts/make.mjs)
const FIRE_SIZE = [1036, 1280];
const DARK = [420, 460, 420, 60];
const FIRE_AT = [493, 600];
// The roof is this wide; where it opens there is this much room, upright and wide
const ROOF_WIDE = 1204;
const UNDER_IT = [[1345, 742, 1645, 1247], [1290, 760, 1720, 1225], [1130, 832, 1890, 1188]];
// All that opens
const OPENING = [905, 604, 2110, 1320];
const WIDE = 1000;

// Each side as it is cut out (cuts/make.mjs), with its box in the photograph
const SIDES = [
  { ...ROOF.sides[0], src: left, box: [0.35195, 0.40422, 0.17148, 0.26596] },
  { ...ROOF.sides[3], src: right, box: [0.62578, 0.40715, 0.19961, 0.25718] },
  { ...ROOF.sides[1], src: frontLeft, box: [0.36641, 0.42765, 0.25625, 0.34446] },
  { ...ROOF.sides[2], src: frontRight, box: [0.57734, 0.42472, 0.24805, 0.34739] },
];
const TOP_BOX = [0.48047, 0.28881, 0.18828, 0.14938];
const FOLDS = SIDES.map(({ name, hinge }) => foldsOut(`inside-roof-${name}`, hinge, ROOF)).join('\n');

const share = (part) => `${(part * 100).toFixed(3)}%`;
const boxed = ([x, y, w, h]) => ({ left: share(x), top: share(y), width: share(w), height: share(h) });
/** Where on its box a side is hinged: the middle of its eave. */
const hinged = ([[ax, ay], [bx, by]], [x, y, w, h]) => {
  const [W, H] = ROOF.size;
  return `${share(((ax + bx) / 2 / W - x) / w)} ${share(((ay + by) / 2 / H - y) / h)}`;
};

function laid(layer, view) {
  const [W, H] = view;
  const [w, h] = ROOF.size;
  const isWide = W >= WIDE;
  // The whole roof in sight, the photograph to the window's foot
  const near = Math.max(W / w, Math.min((W * 0.9) / ROOF_WIDE, (H * 0.8) / h));
  const roof = covering(ROOF.size, place([1507, h], [0.5, isWide ? 1.04 : 1], near), [W, Math.min(H, h * near)]);
  if (h * near < H) roof.y = H - h * near;
  const past = through(UNDER_IT, view);
  const out = { from: roof, to: place(past.at, [0.5, 0.5], past.k), soft: 1.5 };
  lay(layer('hall'), ROOF.size, out.from, out.to, view, { size: 'from', soft: out.soft });

  // Under it: the fire in the middle of the hall, and at the end those round it over all of the window
  const large = Math.max(W / FIRE_SIZE[0], H / FIRE_SIZE[1]) * 1.005;
  const end = covering(FIRE_SIZE, place(isWide ? [518, 470] : [616, 620], [0.5, 0.5], large), view);
  const { from, soft } = fills(OPENING, out, { size: FIRE_SIZE, round: DARK, at: FIRE_AT, seen: [1479, isWide ? 1030 : 1010], k: near * (isWide ? 0.96 : 0.82), to: end }, view);
  lay(layer('fire'), FIRE_SIZE, from, end, view, { soft });
}

/**
 * "Ashram seva": the ashram's eight-sided roof from above. As one scrolls its small upper roof lifts off and its sides fold outwards, each on its own eave, as
 * a flower opens; under it they sit round the fire, and one goes in to them. words: a group of words.streams
 */
export function InsideRoof({ words }) {
  const stage = useStage(laid);
  return (
    <section className="inside-roof" aria-labelledby={headingId('ashram')}>
      <style>{FOLDS}</style>
      <div className="inside-roof__way">
        <div className="inside-roof__stage" ref={stage}>
          <div className="inside-layer inside-roof__fire" data-layer="fire">
            <img src={fire} alt={FIRE.alt} style={goesRound(FIRE_SIZE, DARK)} />
          </div>
          <div className="inside-layer inside-roof__hall" data-layer="hall">
            <img src={hall} alt={HALL.alt} width={HALL.width} height={HALL.height} />
            <div className="inside-roof__sky" />
            {SIDES.map(({ name, src, box, hinge }) => (
              <div key={name} className="inside-roof__side" style={{ ...boxed(box), transformOrigin: hinged(hinge, box), '--folds': `inside-roof-${name}`, '--under': `inside-roof-${name}-under` }}>
                <img src={src} alt="" />
                <img className="inside-roof__under" src={src} alt="" />
              </div>
            ))}
            <img className="inside-roof__top" src={top} alt="" style={boxed(TOP_BOX)} />
          </div>
          <h3 className="inside-roof__title t-title" id={headingId('ashram')}><span className="container">{words.title}</span></h3>
        </div>
      </div>
      <div className="inside-still inside-roof__still">
        <div className="inside-roof__still-fire" style={{ aspectRatio: FIRE_SIZE.join(' / ') }}><img src={fire} alt={FIRE.alt} loading="lazy" style={goesRound(FIRE_SIZE, DARK)} /></div>
      </div>
      <div className="container inside-roof__says">
        {words.items.map(({ title, text }) => (
          <div key={title} className="inside-roof__one">
            <h4 className="t-heading-l">{title}</h4>
            <p className="inside-roof__text t-body">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
