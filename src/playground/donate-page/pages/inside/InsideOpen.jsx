import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import cloth from './cuts/blanket-cloth.webp?url';
import garden from './cuts/embrace-wide.webp?url';
import ground from './cuts/blanket-ground.webp?url';
import people from './cuts/embrace-people.webp?url';
import blanket from './cuts/blanket-open.webp?url';
import { BLANKET } from './cuts/shapes.js';
import { covering, fills, goesRound, lay, place, through } from './camera.js';
import { InsidePower } from './InsidePower.jsx';
import { photo } from './photos.js';
import { useStage } from './useStage.js';
import './inside-open.css';

const NIGHT = photo('seva-blanket');
const EMBRACE = photo('sangha-embrace');
const NIGHT_SIZE = BLANKET.size;
const EMBRACE_SIZE = [EMBRACE.width, EMBRACE.height];
// Round them the garden goes on, out of focus (cuts/make.mjs)
const GARDEN = [620, 900, 620, 60];
// In the blanket, between its folds: what has to grow over the whole window
const IN_THE_CLOTH = [[338, 480, 648, 878]];
// All of it
const CLOTH = [298, 332, 941, 911];
// The blanket and the volunteer who opens it [left, top, right, bottom], which stand whole between the header and the words; between the two faces of the
// embrace, and the middle of both who embrace
const SPREAD = [298, 296, 948, 916];
const HEADER = 62;
const FACES = [955, 555];
const AMONG = [1120, 620];
// From here on the words stand beside the photograph (inside-open.css)
const BESIDE = 1000;

/** The layers of the first screen, for a window of W × H. */
function laid(layer, view) {
  const [W, H] = view;
  const isWide = W >= BESIDE;
  // Below the photograph its ground goes on into the dark (.inside-open__ground), so it may be as small as they need it
  const words = layer('words');
  const [left, top, right, bottom] = SPREAD;
  const room = words.offsetTop - HEADER;
  const near = Math.max((W / NIGHT_SIZE[0]) * 1.01, Math.min((W * 0.96) / (right - left), room / (bottom - top)));
  const up = Math.min(0, HEADER + Math.max(0, room - (bottom - top) * near) * 0.5 - top * near);
  const { x } = covering(NIGHT_SIZE, place([(left + right) / 2, 0], [isWide ? 0.4 : 0.5, 0], near), view);
  const night = { x, y: up, k: near };
  const past = through(IN_THE_CLOTH, view);
  const out = { from: night, to: place(past.at, [0.5, 0.5], past.k), soft: 1.15 };
  lay(layer('night'), NIGHT_SIZE, out.from, out.to, view, { size: 'from', soft: out.soft });

  // Those who are in it lie behind all of the cloth from the start, their faces where it hangs from his hand
  const whole = Math.max(W / EMBRACE_SIZE[0], H / EMBRACE_SIZE[1]) * 1.01;
  const end = covering(EMBRACE_SIZE, place(isWide ? AMONG : FACES, [0.5, isWide ? 0.46 : 0.38], whole), view);
  const { from, soft } = fills(CLOTH, out, { size: EMBRACE_SIZE, round: GARDEN, at: FACES, seen: isWide ? [560, 590] : [490, 600], k: near * 0.46, to: end }, view);
  lay(layer('day'), EMBRACE_SIZE, from, end, view, { soft });
}

/**
 * The first screen, and what follows from it without a cut: a volunteer spreads a blanket by night; one scrolls, and goes into the cloth, where two
 * embrace; it opens round one, and one stands with them in daylight. Then they stay beside the words about the one who gives, nearer with each line, until
 * at the last the garden behind them has gone into light.
 * hero, name, power: words.hero, words.form.heading, words.dana;  onGift(button, event);  firstRef: to the last row (the phone's bar comes once it has gone)
 */
export function InsideOpen({ hero, name, power, onGift, firstRef }) {
  const stage = useStage(laid);
  const [first, rest] = name.split(/(?<=:) /);
  return (
    <div className="inside-open">
      <section className="inside-open__stage" ref={stage} aria-labelledby="inside-name" data-nav="dark">
        <div className="inside-open__box">
          <div className="inside-open__world">
            <div className="inside-open__near">
              <div className="inside-layer" data-layer="day">
                <img className="inside-open__garden" src={garden} alt={EMBRACE.alt} style={goesRound(EMBRACE_SIZE, GARDEN)} />
                <img className="inside-open__people" src={people} alt="" />
              </div>
            </div>
            <div className="inside-layer inside-open__night" data-layer="night">
              <img src={blanket} alt={NIGHT.alt} width={NIGHT.width} height={NIGHT.height} fetchPriority="high" />
              <img className="inside-open__cloth" src={cloth} alt="" />
              <img className="inside-open__ground" src={ground} alt="" />
            </div>
          </div>
        </div>
        <div className="inside-open__foot" />
        <div className="inside-open__first">
          <div className="container inside-open__words">
            <h1 className="inside-open__name" id="inside-name" data-layer="words">
              <span className="inside-open__dana t-display">{first}</span>{' '}
              <span className="inside-open__rest t-title-s">{rest}</span>
            </h1>
            <div className="inside-open__ways">
              <ul className="inside-open__list" aria-label={hero.label}>
                {hero.slides.map(({ key, title, buttons }, i) => (
                  <li key={key}>
                    <button type="button" className="inside-open__way t-heading" ref={i === hero.slides.length - 1 ? firstRef : undefined} onClick={(e) => onGift(buttons[0], e)}>
                      <span>{title}</span> <ArrowIcon />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="inside-open__note t-meta">{hero.note}</p>
            </div>
          </div>
        </div>
      </section>
      <img className="inside-still inside-open__still" src={EMBRACE.src} alt={EMBRACE.alt} width={EMBRACE.width} height={EMBRACE.height} loading="lazy" />
      <section className="inside-open__says" id="power" aria-labelledby={headingId('power')}>
        <InsidePower words={power} />
      </section>
    </div>
  );
}
