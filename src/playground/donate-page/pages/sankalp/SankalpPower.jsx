import { arrives } from '#components/arrive/arrives.js';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { Quote } from '#components/Quote.jsx';
import { SankalpPart } from './SankalpPart.jsx';
import './sankalp-power.css';

/** The inner power of Dāna: four rows between lines of the brush, each with its Hindi word in the margin. words: `dana` */
export const SankalpPower = ({ words: { eyebrow, heading, quote, intro, items } }) => (
  <SankalpPart
    id="dana"
    label={eyebrow}
    title={heading}
    wide={
      <ul className="sankalp-power__rows">
        {items.map(({ title, hindi, text }) => (
          <li key={title} className="sankalp-power__row" ref={arrives}>
            <InkLine className="sankalp-power__line" />
            <p className="sankalp-power__hindi t-title" lang="hi">{hindi}</p>
            <h3 className="sankalp-power__name t-heading">{title}</h3>
            <p className="sankalp-power__text t-body">{text}</p>
          </li>
        ))}
      </ul>
    }
  >
    <Quote className="sankalp-power__quote" quote={quote.text} name={quote.name} size="m" marks />
    <p className="sankalp-power__intro t-lede">{intro}</p>
  </SankalpPart>
);
