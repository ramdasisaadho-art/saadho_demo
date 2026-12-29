import { Quote } from '#components/Quote.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { WalkButtons } from './WalkButtons.jsx';
import './walk-nitya.css';

/** Nitya Dāna: only words. After the photographs a place to rest. */
export function WalkNitya({ words, surface, onGift }) {
  return (
    <Section id="nitya" surface={surface}>
      <SectionHead id="nitya" align="center" eyebrow={words.eyebrow} title={words.heading} mark={<TitleMark name="rule-m" className="dana-walk-gold" />} />
      <Quote quote={words.quote.text} name={words.quote.name} size="l" align="center" marks />
      <p className="dana-walk-nitya__text t-body">{words.text}</p>
      <WalkButtons centred buttons={[words.button]} onGift={onGift} />
    </Section>
  );
}
