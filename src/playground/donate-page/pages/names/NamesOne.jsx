import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { Quote } from '#components/Quote.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { NamesPicture } from './NamesPicture.jsx';
import { GIVER, parted, PICTURES } from './pictures.js';
import './names-one.css';

const ID = 'dana';

/**
 * The section after the first screen. The photographs of the four causes stand in its title side by side, come together, and are one: the one
 * who gives. Then the four gifts of giving (children), and Gurudev's words.
 * causes: the keys of the causes, in order
 */
export function NamesOne({ dana, causes, children }) {
  const line = useRef(null);
  const { arrived, still, mark } = useArrival(line, 0.2);
  const [before, after] = parted(dana.heading, GIVER);
  return (
    <Section id={ID} surface="sand" column={false} className="names-one">
      <p className="names-one__sanskrit t-hindi" lang="sa">
        {dana.sanskrit}
      </p>
      <p className="names-one__eyebrow t-label">{dana.eyebrow}</p>
      <div ref={line} className={cx('names-one__line', arrived && 'is-here', still && 'is-still')} data-arrived={mark}>
        <h2 className="names-one__title t-title" id={headingId(ID)}>
          <span className="names-one__before">{before}</span>{' '}
          <span className="names-one__place" style={{ '--names-count': causes.length }}>
            <NamesPicture picture={GIVER} isWhole={arrived} className="names-one__giver" />
            {causes.map((key, i) => (
              <NamesPicture key={key} picture={PICTURES[key]} className="names-one__small" style={{ '--i': i }} />
            ))}
          </span>
          <span className="names-one__after">{after}</span>
        </h2>
        <p className="names-one__intro t-lede">{dana.intro}</p>
      </div>
      {children}
      <Quote className="names-one__quote" quote={dana.quote.text} name={dana.quote.name} size="l" align="center" sign="brush" marks />
    </Section>
  );
}
