import { BrushedWords } from '#components/brushed/BrushedWords.jsx';
import { cx } from '#lib/cx.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { RiverWash } from './RiverWash.jsx';
import './river-sadhana.css';

/** The text, with what stands in quotation marks (Gurudev's words) on a stroke of the brush. */
const withHisWords = (text) => text.split(/("[^"]+")/).map((part, i) => (i % 2 ? <BrushedWords key={part} kind="full">{part}</BrushedWords> : part));

/** Seva is sadhana: the river has come to the sea. words: `sadhana` */
export function RiverSadhana({ words: { eyebrow, heading, text } }) {
  return (
    <Section id="sadhana" className="seva-river-sadhana">
      <RiverWash name="seva-sea" className="seva-river-sadhana__wash" />
      <div className={cx('seva-river-sadhana__words', 'seva-river-clear')}>
        <SectionHead id="sadhana" eyebrow={eyebrow} title={heading} align="center" mark={<TitleMark className="seva-river-mark" name="rule-m" />} />
        <p className="seva-river-sadhana__text t-body">{withHisWords(text)}</p>
      </div>
    </Section>
  );
}
