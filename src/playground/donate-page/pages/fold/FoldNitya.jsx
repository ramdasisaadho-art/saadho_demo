import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { Quote } from '#components/Quote.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { FoldPhoto } from './FoldPhoto.jsx';
import './fold-nitya.css';

/** Giving every month: the page's one dark band, out of which the golden light of the abhishekam comes. words: `nitya` */
export function FoldNitya({ words: { eyebrow, heading, quote, text, button }, onGift }) {
  return (
    <Section id="fold-nitya" surface="night" column={false} className="fold-nitya">
      <FoldPhoto name="pouring" at="50% 40%" className="fold-nitya__photo" />
      <div className="fold-nitya__words" ref={arrives}>
        <SectionHead id="fold-nitya" eyebrow={eyebrow} title={heading} className="fold-nitya__head" />
        <Quote quote={quote.text} name={quote.name} size="m" marks />
        <p className="fold-nitya__text t-body">{text}</p>
        <Button onClick={(e) => onGift(button, e)} aria-haspopup="dialog">{button.label}</Button>
      </div>
    </Section>
  );
}
