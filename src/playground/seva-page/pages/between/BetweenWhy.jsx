import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { groupsOf } from './divide.js';
import { photoOf } from './photos.js';
import './between-why.css';

const CAPS = photoOf('seva-kit-caps');
const SETTLEMENT = photoOf('seva-moment-settlement', '37% 60%');

/**
 * Why seva: two upright photographs at two heights, and the words between them, at the top and at the foot; under all, the last sentence, large.
 * words: `why`
 */
export function BetweenWhy({ words: { heading, text } }) {
  const [first, then, last] = groupsOf(text, [3, 3, 1]);
  return (
    <section id="why" className="seva-between-why" aria-labelledby="why-title">
      <div className="container seva-between-why__all">
        <div ref={arrives} className="seva-between-why__left"><Photo photo={CAPS} className="seva-between-why__photo" /></div>
        <div className="seva-between-why__words">
          <div ref={arrives}>
            <h2 className="seva-between-why__title t-title" id="why-title">{heading}</h2>
            <p className="t-lede">{first}</p>
          </div>
          <p ref={arrives} className="t-lede">{then}</p>
        </div>
        <div ref={arrives} className="seva-between-why__right"><Photo photo={SETTLEMENT} className="seva-between-why__photo" /></div>
        <p ref={arrives} className="seva-between-why__last t-title-s">{last}</p>
      </div>
    </section>
  );
}
