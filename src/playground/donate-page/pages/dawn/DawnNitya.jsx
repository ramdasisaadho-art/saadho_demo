import { Quote } from '#components/Quote.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { DawnButtons } from './DawnButtons.jsx';
import { DawnMonths } from './DawnMonths.jsx';
import './dawn-nitya.css';

/** Each day anew: the monthly offering. */
export function DawnNitya({ eyebrow, heading, quote, text, button, onGift }) {
  return (
    <Section id="dawn-nitya" className="dawn-nitya">
      <SectionHead id="dawn-nitya" align="center" eyebrow={eyebrow} title={heading} className="dawn-nitya__head" />
      <Quote quote={quote.text} name={quote.name} size="l" align="center" marks />
      <DawnMonths className="dawn-nitya__months" />
      <p className="dawn-nitya__text t-body">{text}</p>
      <DawnButtons buttons={[button]} onGift={onGift} />
    </Section>
  );
}
