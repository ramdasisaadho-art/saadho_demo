import { useEffect, useRef, useState } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { GLIMPSES } from './photos.js';
import './meal-glimpses.css';

/** One step of the arrows, as a share of what is seen. */
const STEP = 0.7;

/**
 * Glimpses of the sangha: photographs of different sizes beside and over one another, that one looks through with a finger. The moving is the browser's own; it
 * stops wherever the finger leaves it. On a laptop two arrows help, where there is more than is seen. words: words.fires
 */
export function MealGlimpses({ words }) {
  const row = useRef(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  function look() {
    const { scrollLeft, scrollWidth, clientWidth } = row.current;
    const now = { start: scrollLeft < 4, end: scrollLeft > scrollWidth - clientWidth - 4 };
    setEnds((was) => (was.start === now.start && was.end === now.end ? was : now));
  }
  useEffect(() => {
    const watch = new ResizeObserver(look);
    watch.observe(row.current);
    return () => watch.disconnect();
  }, []);

  const step = (dir) => row.current.scrollBy({ left: dir * STEP * row.current.clientWidth, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });

  return (
    <Section id="fires" surface="sand" column={false} className="meal-glimpses">
      <SectionHead id="fires" className="meal-glimpses__head" title={words.heading} intro={words.text} />
      <div ref={arrives}>
        <ul className="meal-glimpses__row no-bar" ref={row} onScroll={look} tabIndex={0} aria-labelledby={headingId('fires')} data-nav="picture">
          {GLIMPSES.map(({ wide, photos }, i) => (
            <li key={i} className={cx('meal-glimpses__column', photos.length > 1 && 'meal-glimpses__column--two')} style={{ '--wide': wide }}>
              {photos.map((photo) => (
                <div key={photo.name} className="meal-glimpses__one" data-photo={photo.name}><Photo photo={photo} sizes="(min-width: 861px) 40vw, 90vw" /></div>
              ))}
            </li>
          ))}
        </ul>
        <div className="meal-glimpses__steps" hidden={ends.start && ends.end}>
          <StepButton dir={-1} label="Previous" onClick={() => step(-1)} disabled={ends.start} />
          <StepButton dir={1} label="Next" onClick={() => step(1)} disabled={ends.end} />
        </div>
      </div>
    </Section>
  );
}
