import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-text.css';
import { BrushTitle } from './BrushTitle.jsx';
import './brush-why.css';

/** The last sentence apart: [all before it, it]. */
const lastApart = (text) => {
  const at = text.lastIndexOf('. ', text.length - 2) + 1;
  return [text.slice(0, at), text.slice(at + 1)];
};

/** The title at the left, the words at the right. Their last sentence, the river's, is a paragraph of its own, in clay. */
export function BrushWhy({ words: { heading, text } }) {
  const [most, last] = lastApart(text);
  return (
    <Section id="why" column={false} className="seva-brush-part">
      <div className="seva-brush-why">
        <SectionHead id="why" title={<BrushTitle>{heading}</BrushTitle>} className="seva-brush-why__head" />
        <div className="seva-brush-why__text section-text t-body-l">
          <p>{most}</p>
          <p className="seva-brush-why__last t-highlight-l">{last}</p>
        </div>
      </div>
    </Section>
  );
}
