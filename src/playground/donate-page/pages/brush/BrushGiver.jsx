import { useId, useRef, useState } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { useArrival, useMediaQuery } from '#lib/hooks.js';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section.css';
import { PaintStroke } from './PaintStroke.jsx';
import { SPEAKER } from './pictures.js';
import './brush-giver.css';

const between = (x, from, to) => Math.min(1, Math.max(0, (x - from) / (to - from)));
const soft = (t) => t * t * (3 - 2 * t);
/** A value on its way through a list of [place, value], softly from each to the next. */
const through = (places) => (x) => {
  const i = places.findIndex(([at]) => x < at);
  if (i === 0) return places[0][1];
  if (i < 0) return places.at(-1)[1];
  const [[from, one], [to, other]] = [places[i - 1], places[i]];
  return one + (other - one) * soft(between(x, from, to));
};

/** Where the words stand, from the corner of the paint's box. */
function wordsIn(box) {
  const { left, top } = box.getBoundingClientRect();
  return [...box.parentElement.querySelectorAll('.brush-giver__hindi > span')].map((word) => {
    const is = word.getBoundingClientRect();
    return { left: is.left - left, right: is.right - left, top: is.top - top, bottom: is.bottom - top };
  });
}

/** Across the page: broad and full under the first two words, then lifted, so that the others stand on the paper over a last breath of paint. */
function across(width, height, box) {
  const words = wordsIn(box);
  const [, second, third, last] = words;
  const middle = (words[0].top + words[0].bottom) / 2 - 7;
  const low = words[0].bottom + 24;
  const lifts = [second.right + 6, (second.right + third.left) / 2 + 40, third.left + 10];
  const m = through([[0, middle + 6], [second.left, middle - 1], [lifts[0], middle], [lifts[2], low], [last.right, low + 3], [width, low - 6]]);
  const half = through([[0, 66], [words[0].left, 62], [second.right, 60], [lifts[2] + 30, 23], [last.left, 14], [width, 8]]);
  const ink = through([[0, 1.2], [second.left, 1.12], [second.right + 10, 0.98], [third.left, 0.6], [third.right + 40, 0.3], [last.left, 0.08], [last.right + 30, -0.2], [Math.max(width, last.right + 80), -0.6]]);
  return { seed: 12, sets: -160, along: (s) => [m(s * width), half(s * width), ink(s * width)] };
}

/** On a phone: down beside them. */
function down(width, height, box) {
  const words = wordsIn(box);
  const ink = through([[0, 1.2], [words[1].top, 1], [words[2].top, 0.55], [words[3].top, 0.12], [Math.max(height, words[3].bottom + 60), -0.5]]);
  const half = through([[0, width * 0.33], [words[2].top, width * 0.3], [height, width * 0.2]]);
  return { seed: 21, sets: 4, isDown: true, along: (s) => [width * 0.46 + 4 * Math.sin(s * 5), half(s * height), ink(s * height)] };
}

/** One gift of giving: its word and its name, and what it says once it is asked. */
function Gift({ id, gift, isOn, isOpen, open }) {
  return (
    <li className="brush-giver__gift" data-on={isOn || undefined} data-open={isOpen || undefined}>
      <h3>
        <button type="button" className="brush-giver__ask" aria-expanded={isOpen} aria-controls={id} onClick={open}>
          <span className="brush-giver__hindi t-hindi" lang="hi"><span>{gift.hindi}</span></span>
          <span className="brush-giver__name t-heading">{gift.title}<PenIcon name="down" className="brush-giver__sign" /></span>
        </button>
      </h3>
      <div className="brush-giver__says" id={id} inert={!isOpen}>
        <div><p className="t-body">{gift.text}</p></div>
      </div>
    </li>
  );
}

/** What giving does within: one stroke over four words, full at the first and hardly a breath at the last. */
export function BrushGiver({ sanskrit, eyebrow, heading, intro, items, quote }) {
  const id = useId();
  const pass = useRef(null);
  const isNarrow = useMediaQuery('(max-width: 860px)');
  const { arrived } = useArrival(pass, 0.2);
  const [come, setCome] = useState(0);
  const [isBare, setBare] = useState(false);
  const [open, setOpen] = useState(null);
  const places = useRef(null);
  const follow = (front) => {
    if (front === Infinity) {
      setCome(items.length);
      setOpen((is) => is ?? 0);
      return;
    }
    places.current ??= wordsIn(pass.current.querySelector('.brush-paint')).map((word) => (isNarrow ? word.top : word.left));
    const by = places.current.filter((at) => front > at + 130).length;
    setCome((is) => Math.max(is, by));
  };
  return (
    <section className="brush-giver program-section" id="dana" aria-labelledby={headingId('dana')} data-bare={isBare || undefined}>
      <div className="container" ref={arrives}>
        <p className="brush-giver__verse t-hindi" lang="sa">{sanskrit}</p>
        <SectionHead id="dana" eyebrow={eyebrow} title={heading} intro={intro} align="center" />
      </div>
      <div className="brush-giver__pass" ref={pass}>
        <PaintStroke
          className="brush-giver__paint"
          draw={isNarrow ? down : across}
          watch=".brush-giver__gift"
          goes={arrived}
          takes={4200}
          waits={150}
          onFront={follow}
          onUnable={() => {
            setBare(true);
            follow(Infinity);
          }}
        />
        <ul className="container brush-giver__gifts">
          {items.map((gift, i) => (
            <Gift key={gift.title} id={`${id}-${i}`} gift={gift} isOn={i < come} isOpen={i === open} open={() => setOpen(i === open ? null : i)} />
          ))}
        </ul>
      </div>
      <div className="brush-giver__voice" ref={arrives}>
        <Photo className="brush-giver__speaker" photo={SPEAKER} />
        <Quote className="brush-giver__quote" quote={quote.text} name={quote.name} marks size="l" />
      </div>
    </section>
  );
}
