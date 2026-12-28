import { useState } from 'react';
import { GROWTH } from '#components/icons/growth.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PaintedIcon } from '#components/icons/PaintedIcon.jsx';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { GalleryBead } from '#studies/gallery/GalleryBead.jsx';
import { STAMPS } from '#studies/night/marks.js';
import './night-icons.css';

const photos = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];
const rows = [
  ['Clay', 'print-star', STAMPS],
  ['Brush', 'brush-star', GROWTH],
];

/** The three that are on the page, close up. */
const Gold = () => (
  <div className="night-icons">
    <div className="night-icons__gold" aria-label="Diya, lotus and sunrise flame" role="img">
      {['diya-brush', 'lotus-brush', 'flame-brush'].map((name) => (
        <PaintedIcon key={name} name={name} className="night-icons__painting" />
      ))}
    </div>
  </div>
);

/** A close look at both sets together. The page links show them at reading size. */
function Marks({ state, go }) {
  const at = photos.indexOf(state);
  const [start, setStart] = useState(0);
  const last = photos.length - 2;
  return (
    <div className="night-icons">
      {rows.map(([name, mark, steps]) => (
        <div key={name} className="night-icons__row">
          <span className="night-icons__tag t-label"><Ornament name={mark} />{name}</span>
          <div className="night-icons__steps">
            {steps.map((step) => <Ornament key={step} name={step} />)}
          </div>
        </div>
      ))}
      <div role="group" aria-label="One photo in view">
        <CarouselControls
          single
          Dot={GalleryBead}
          labels={photos}
          isOn={(i) => i === at}
          atStart={at === 0}
          atEnd={at === photos.length - 1}
          onGo={(i) => go(photos[i])}
          onStep={(dir) => go(photos[at + dir])}
        />
      </div>
      <div className="night-icons__pair" role="group" aria-label="Two cards in view">
        <CarouselControls
          Dot={GalleryBead}
          labels={photos}
          isOn={(i) => i === start || i === start + 1}
          atStart={start === 0}
          atEnd={start === last}
          onGo={(i) => setStart(Math.min(i, last))}
          onStep={(dir) => setStart(start + dir)}
        />
      </div>
    </div>
  );
}

export default {
  part: ['every/icons'],
  tab: 'Mahashivratri',
  names: {
    gold: 'Diya, lotus and flame in gold',
    marks: 'Seals, seeds and dots',
  },
  about: 'The drawings made for the page of the night.',
  notes: {
    gold: 'The lamp burns under the painting of the Shivalinga, the lotus marks each part of the night, and the flame its end at sunrise. On the page each is lit as you come to it.',
    marks: 'Compare the two small marks for Mandatory and the four steps, then try the arrows and dots. The clay seals show each action. In the brush drawings a seed grows into a lotus. The controls stand on paper for one photo and on the dark ground for two cards at once.',
  },
  uses: {
    gold: '/programs/mahashivratri#why-this-night',
    marks: [
      '/study/programs/mahashivratri?related=clay&process=clay&gallery=brush#registration',
      '/study/programs/mahashivratri?related=brush&process=brush&gallery=brush#registration',
      '/study/programs/panchakshari?icons=bold#what-opens',
    ],
  },
  on: ['paper', 'sand'],
  plays: null,
  tile: { width: 540 },
  wide: true,
  states: { Second: {}, First: {}, Third: {}, Fourth: {}, Fifth: {}, Sixth: {} },
  versions: { gold: Gold, marks: Marks },
};
