import { useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { halves } from './divide.js';
import { photoOf } from './photos.js';
import { useParted } from './useParted.js';
import './between-closing.css';

const CHILD = photoOf('seva-moment-8520', '36% 30%');

/**
 * The last words: one line right across the page, which parts as one comes to it, and a child's smile grows in it.
 * words: `closing`
 */
export function BetweenClosing({ words: { heading, line, button } }) {
  const whole = useRef(null);
  // Beside the photograph, or above and under it
  useParted(whole, { across: () => window.innerWidth > 700, grows: true });
  const [first, second] = halves(heading, 2);
  return (
    <section id="closing" ref={whole} className="seva-between-closing container" aria-labelledby="closing-title">
      <div className="seva-between-closing__line">
        <h2 className="seva-between-closing__name t-display" id="closing-title">
          <span className="seva-between-closing__first" data-half="first">{first}</span>{' '}
          <span className="seva-between-closing__second" data-half="second">{second}</span>
        </h2>
        <div className="seva-between-closing__frame" data-opens=""><Photo photo={CHILD} /></div>
      </div>
      <div className="seva-between-closing__says" data-after="">
        <p className="t-highlight">{line}</p>
        <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
      </div>
    </section>
  );
}
