import { useMemo } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Broken, Ground } from './Ground.jsx';
import { Items } from './Resting.jsx';
import './crossed.css';

const MEAL = { photo: 'seva-serving', crop: { right: '50% 70%', left: '50% 70%', narrow: '58% 60%' } };
const ROOF = { photo: 'ashram-hall', crop: { left: '64% 70%', narrow: '68% 60%' } };
const NIGHT = { photo: 'seva-walk-by-night', crop: { right: '50% 62%', narrow: '56% 78%' } };

const Give = ({ button, onGift }) => (
  <div className="whisper-buttons">
    <Button iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>
  </div>
);

/** Annadanam: a wide photograph, its name at the foot, and what it says under it. */
export function Annadanam({ slide, text, side, onGift }) {
  return (
    <Ground id="annadanam" side={side} crossing={{ ...MEAL, word: slide.title }} className="whisper-meal">
      <div className="whisper-says whisper-meal__says" ref={arrives}>
        <p className="t-body">{text}</p>
        <Give button={slide.buttons[0]} onGift={onGift} />
      </div>
    </Ground>
  );
}

/** The ashram: its name goes to the left, over the slates of the roof. */
export function Ashram({ group, slide, onGift }) {
  return (
    <Ground id="ashram" tag="article" side="left" as="h3" crossing={{ ...ROOF, word: group.title }} className="whisper-roof">
      <div className="whisper-says whisper-roof__says" ref={arrives}>
        <p className="t-body">{slide.lineOr}</p>
        <Items items={group.items} />
        <Give button={slide.buttons[0]} onGift={onGift} />
      </div>
    </Ground>
  );
}

/** Every month, the other of the page's two large moments: one long line flows from the paper into the night sky. */
export function Monthly({ nitya, onGift }) {
  const word = useMemo(() => <Broken text={nitya.heading} after={[3]} />, [nitya.heading]);
  return (
    <Ground id="monthly" side="right" crossing={{ ...NIGHT, word }} className="whisper-night">
      <div className="whisper-says whisper-night__says" ref={arrives}>
        <p className="whisper-night__label t-label">{nitya.eyebrow}</p>
        <p className="t-body">{nitya.text}</p>
        <Give button={nitya.button} onGift={onGift} />
      </div>
    </Ground>
  );
}
