import { Section } from '../Section.jsx';
import { Lines } from '../Lines.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { SectionCta } from '../SectionCta.jsx';
import './list-plain.css';

/**
 * A list, plain: the head with its lead-in, the items one under another, a closing paragraph
 * and the call. It has no place for the items' tags and emblems, or the list's emblem.
 */
export function ListPlain({ id, eyebrow, title, intro, items, outro, cta }) {
  return (
    <Section id={id} surface="sand">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" />
      <ul className="list-plain__items">
        {items.map((item, i) => (
          <li key={i} className="list-plain__item t-statement-s">
            {item.text}
          </li>
        ))}
      </ul>
      {cta && <SectionCta cta={cta} />}
      {outro && <p className="list-plain__outro t-body"><Lines value={outro} /></p>}
    </Section>
  );
}
